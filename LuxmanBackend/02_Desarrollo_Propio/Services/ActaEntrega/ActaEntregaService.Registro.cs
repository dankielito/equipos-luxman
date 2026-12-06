using System;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Registro transaccional de nuevas actas de entrega con firma Base64 y cierre del proyecto.
    /// </summary>
    public partial class ActaEntregaService
    {
        public ActaEntrega Crear(ActaEntregaRequestDTO datos)
        {
            if (datos.IdProyecto <= 0)
                throw new ArgumentException("Selecciona un proyecto válido (id_proyecto) para registrar el acta.");

            if (string.IsNullOrWhiteSpace(datos.NombreReceptor))
                throw new ArgumentException("El nombre de quien recibe el equipo (nombre_receptor) es obligatorio.");

            string firmaLimpia = (datos.FirmaBase64 ?? "").Trim();
            if (string.IsNullOrWhiteSpace(firmaLimpia) ||
                !firmaLimpia.StartsWith(ParametrosActasEntrega.PrefijoDataUrlImagen, StringComparison.OrdinalIgnoreCase) ||
                firmaLimpia.Length < ParametrosActasEntrega.LongitudMinimaFirmaBase64)
            {
                throw new ArgumentException("La firma digital del cliente en el recuadro es obligatoria.");
            }

            string receptorLimpio = datos.NombreReceptor.Trim();
            if (receptorLimpio.Length > ParametrosActasEntrega.MaxLongitudNombreReceptor)
                throw new ArgumentException("El nombre del receptor no puede exceder 150 caracteres.");

            string? puestoLimpio = string.IsNullOrWhiteSpace(datos.PuestoReceptor)
                ? null
                : datos.PuestoReceptor.Trim();
            if (puestoLimpio != null && puestoLimpio.Length > ParametrosActasEntrega.MaxLongitudPuestoReceptor)
                throw new ArgumentException("El puesto del receptor no puede exceder 120 caracteres.");

            string? observacionesLimpias = string.IsNullOrWhiteSpace(datos.Observaciones)
                ? null
                : datos.Observaciones.Trim();

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            int idActaCreada;
            using (var transaccion = conexion.BeginTransaction())
            {
                using (var cmdExiste = new NpgsqlCommand(@"
                    SELECT estado_venta
                    FROM proyectos_venta
                    WHERE id_proyecto = @id_proyecto AND NOT COALESCE(eliminado, FALSE)
                    FOR UPDATE;",
                    conexion, transaccion))
                {
                    cmdExiste.Parameters.AddWithValue("id_proyecto", datos.IdProyecto);
                    object? estadoObj = cmdExiste.ExecuteScalar();
                    if (estadoObj == null)
                        throw new ArgumentException("El proyecto seleccionado no existe o fue eliminado.");

                    string estadoVenta = Convert.ToString(estadoObj)?.Trim().ToUpperInvariant() ?? "";
                    if (estadoVenta != ParametrosActasEntrega.EstadoProyectoElegible)
                        throw new ArgumentException("Únicamente se puede generar Acta de Entrega para proyectos aprobados.");
                }

                int folioDisponible = ObtenerMenorFolioDisponible(conexion, transaccion);
                DateTime ahora = MemebretePdfService.AhoraMexico();

                using (var cmdInsert = new NpgsqlCommand(@"
                    INSERT INTO actas_entrega (
                        numero_folio, id_proyecto, nombre_receptor, puesto_receptor,
                        observaciones, firma_base64, fecha_entrega, eliminado, eliminada, fecha_eliminacion
                    )
                    VALUES (
                        @numero_folio, @id_proyecto, @nombre_receptor, @puesto_receptor,
                        @observaciones, @firma_base64, @fecha_entrega, FALSE, FALSE, NULL
                    )
                    RETURNING id_acta;", conexion, transaccion))
                {
                    cmdInsert.Parameters.AddWithValue("numero_folio", folioDisponible);
                    cmdInsert.Parameters.AddWithValue("id_proyecto", datos.IdProyecto);
                    cmdInsert.Parameters.AddWithValue("nombre_receptor", receptorLimpio);
                    cmdInsert.Parameters.AddWithValue("puesto_receptor", (object?)puestoLimpio ?? DBNull.Value);
                    cmdInsert.Parameters.AddWithValue("observaciones", (object?)observacionesLimpias ?? DBNull.Value);
                    cmdInsert.Parameters.AddWithValue("firma_base64", firmaLimpia);
                    cmdInsert.Parameters.AddWithValue("fecha_entrega", ahora);

                    idActaCreada = (int)cmdInsert.ExecuteScalar()!;
                }

                // actualiza automaticamente acta_entrega_generada, fecha_acta_entrega, nombre_receptor_acta y avanza a Entregado
                using (var cmdActualizarProy = new NpgsqlCommand($@"
                    UPDATE proyectos_venta
                    SET acta_entrega_generada = TRUE,
                        fecha_acta_entrega = NOW(),
                        nombre_receptor_acta = @nombre_receptor,
                        etapa_fabricacion = '{ParametrosActasEntrega.EtapaProyectoEntregado}'
                    WHERE id_proyecto = @id_proyecto;", conexion, transaccion))
                {
                    cmdActualizarProy.Parameters.AddWithValue("nombre_receptor", receptorLimpio);
                    cmdActualizarProy.Parameters.AddWithValue("id_proyecto", datos.IdProyecto);
                    cmdActualizarProy.ExecuteNonQuery();
                }

                transaccion.Commit();
            }

            return ObtenerPorId(idActaCreada)!;
        }
    }
}
