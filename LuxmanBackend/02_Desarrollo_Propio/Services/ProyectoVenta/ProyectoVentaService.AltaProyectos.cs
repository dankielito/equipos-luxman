using System;
using Npgsql;
using NpgsqlTypes;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Creación manual de nuevos proyectos de venta cotizados y vinculación opcional con solicitud previa.
    /// </summary>
    public partial class ProyectoVentaService
    {
        public ProyectoVenta Crear(ProyectoVentaRequestDTO datos)
        {
            if (string.IsNullOrWhiteSpace(datos.NombreProyecto))
                throw new ArgumentException("El nombre del proyecto (nombre_proyecto) es obligatorio.");

            string nombreLimpio = datos.NombreProyecto.Trim();
            if (nombreLimpio.Length > ParametrosProyectoVenta.MaxLongitudNombreProyecto)
                throw new ArgumentException("El nombre del proyecto no puede exceder 200 caracteres.");

            if (datos.MontoCotizado < 0)
                throw new ArgumentException("El monto cotizado no puede ser negativo.");

            string sectorLimpio = ClienteService.NormalizarSector(datos.Sector);
            int? idCliente = (datos.IdCliente == null || datos.IdCliente <= 0) ? null : datos.IdCliente;
            int? idSolicitud = (datos.IdSolicitud == null || datos.IdSolicitud <= 0) ? null : datos.IdSolicitud;
            int? idCalculo = (datos.IdCalculo == null || datos.IdCalculo <= 0) ? null : datos.IdCalculo;

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            int idCreado;
            using (var transaccion = conexion.BeginTransaction())
            {
                DateTime ahora = MemebretePdfService.AhoraMexico();
                int folioDisponible;
                string codigoFolioGuardar;

                string? folioDeSolicitud = null;
                if (idSolicitud != null)
                {
                    using var cmdFolioSol = new NpgsqlCommand(
                        "SELECT folio FROM solicitudes_contacto WHERE id_solicitud = @id_solicitud;",
                        conexion,
                        transaccion);
                    cmdFolioSol.Parameters.AddWithValue("id_solicitud", idSolicitud.Value);
                    folioDeSolicitud = (cmdFolioSol.ExecuteScalar() as string)?.Trim();
                }

                if (!string.IsNullOrWhiteSpace(folioDeSolicitud))
                {
                    codigoFolioGuardar = folioDeSolicitud.ToUpperInvariant();
                    int extraido = ExtraerNumeroDeCodigoFolio(codigoFolioGuardar);
                    folioDisponible = extraido > 0 ? extraido : ObtenerMenorFolioDisponible(conexion, transaccion);
                }
                else
                {
                    folioDisponible = ObtenerMenorFolioDisponible(conexion, transaccion);
                    codigoFolioGuardar = FormatearCodigoFolio(folioDisponible, ahora);
                }

                using (var insertar = new NpgsqlCommand(@"
                    INSERT INTO proyectos_venta (
                        numero_folio, folio, id_cliente, id_solicitud, id_calculo,
                        nombre_proyecto, sector, monto_cotizado,
                        estado_facturacion, estado_venta, etapa_fabricacion, fecha_creacion, eliminado
                    )
                    VALUES (
                        @numero_folio, @folio, @id_cliente, @id_solicitud, @id_calculo,
                        @nombre_proyecto, @sector, @monto_cotizado,
                        'PENDIENTE', 'COTIZADO', 'Cotizado', @fecha_creacion, FALSE
                    )
                    RETURNING id_proyecto;", conexion, transaccion))
                {
                    insertar.Parameters.AddWithValue("numero_folio", folioDisponible);
                    insertar.Parameters.AddWithValue("folio", codigoFolioGuardar);

                    var pCliente = insertar.Parameters.AddWithValue("id_cliente", (object?)idCliente ?? DBNull.Value);
                    pCliente.NpgsqlDbType = NpgsqlDbType.Integer;

                    var pSolicitud = insertar.Parameters.AddWithValue("id_solicitud", (object?)idSolicitud ?? DBNull.Value);
                    pSolicitud.NpgsqlDbType = NpgsqlDbType.Integer;

                    var pCalculo = insertar.Parameters.AddWithValue("id_calculo", (object?)idCalculo ?? DBNull.Value);
                    pCalculo.NpgsqlDbType = NpgsqlDbType.Integer;

                    insertar.Parameters.AddWithValue("nombre_proyecto", nombreLimpio);
                    insertar.Parameters.AddWithValue("sector", sectorLimpio);
                    insertar.Parameters.AddWithValue("monto_cotizado", Math.Round(datos.MontoCotizado, 2));
                    insertar.Parameters.AddWithValue("fecha_creacion", ahora);

                    idCreado = (int)insertar.ExecuteScalar()!;
                }

                if (idSolicitud != null)
                {
                    using var marcarSol = new NpgsqlCommand(
                        "UPDATE solicitudes_contacto SET atendida = TRUE, estado_solicitud = 'APROBADA', folio = COALESCE(NULLIF(TRIM(folio), ''), @folio) WHERE id_solicitud = @id_solicitud;",
                        conexion, transaccion);
                    marcarSol.Parameters.AddWithValue("folio", codigoFolioGuardar);
                    marcarSol.Parameters.AddWithValue("id_solicitud", idSolicitud.Value);
                    marcarSol.ExecuteNonQuery();
                }

                transaccion.Commit();
            }

            return ObtenerPorId(idCreado)!;
        }
    }
}
