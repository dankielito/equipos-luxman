using System;
using Npgsql;
using NpgsqlTypes;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Conversión directa de una solicitud aprobada en registro activo de proyectos_venta
    /// preservando exactamente el folio LUX-YYYY-NNN asignado al prospecto.
    /// </summary>
    public partial class ProyectoVentaService
    {
        public ProyectoVenta CrearAprobadoDesdeSolicitud(
            int idSolicitud,
            int idCliente,
            string razonSocialCliente,
            string sector,
            string nombreProyecto,
            decimal montoCotizado,
            decimal porcentajeAnticipo,
            DateTime? fechaCompromiso)
        {
            string nombreLimpio = string.IsNullOrWhiteSpace(nombreProyecto)
                ? $"Equipo en acero inoxidable — {razonSocialCliente}"
                : nombreProyecto.Trim();
            if (nombreLimpio.Length > ParametrosProyectoVenta.MaxLongitudNombreProyecto)
                nombreLimpio = nombreLimpio.Substring(0, ParametrosProyectoVenta.MaxLongitudNombreProyecto);

            string razonLimpia = razonSocialCliente.Trim();
            if (razonLimpia.Length > ParametrosProyectoVenta.MaxLongitudRazonSocial)
                razonLimpia = razonLimpia.Substring(0, ParametrosProyectoVenta.MaxLongitudRazonSocial);

            string sectorLimpio = ClienteService.NormalizarSector(sector);
            decimal montoLimpio = Math.Round(Math.Max(0m, montoCotizado), 2);
            decimal pctLimpio = Math.Round(Math.Clamp(porcentajeAnticipo, 0m, 100m), 2);
            decimal montoAnticipo = Math.Round(montoLimpio * (pctLimpio / 100m), 2);

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            int idProyectoResultado;
            using (var transaccion = conexion.BeginTransaction())
            {
                string? folioExistenteSolicitud = null;
                DateTime fechaSolicitud = MemebretePdfService.AhoraMexico();

                using (var cmdLeerSol = new NpgsqlCommand(@"
                    SELECT folio, COALESCE(fecha_creacion, NOW())
                    FROM solicitudes_contacto
                    WHERE id_solicitud = @id_solicitud
                    FOR UPDATE;", conexion, transaccion))
                {
                    cmdLeerSol.Parameters.AddWithValue("id_solicitud", idSolicitud);
                    using var lectorSol = cmdLeerSol.ExecuteReader();
                    if (lectorSol.Read())
                    {
                        folioExistenteSolicitud = lectorSol.IsDBNull(0) ? null : lectorSol.GetString(0).Trim();
                        fechaSolicitud = lectorSol.GetDateTime(1);
                    }
                }

                string folioUnico;
                int numeroFolioUnico;

                if (!string.IsNullOrWhiteSpace(folioExistenteSolicitud))
                {
                    folioUnico = folioExistenteSolicitud.ToUpperInvariant();
                    int extraido = ExtraerNumeroDeCodigoFolio(folioUnico);
                    numeroFolioUnico = extraido > 0 ? extraido : idSolicitud;
                }
                else
                {
                    var generado = ObtenerSiguienteFolioConsecutivoGlobal(conexion, fechaSolicitud, transaccion);
                    numeroFolioUnico = generado.NumeroFolio;
                    folioUnico = generado.CodigoFolio;
                }

                int? idExistente = null;
                using (var cmdExiste = new NpgsqlCommand(@"
                    SELECT id_proyecto
                    FROM proyectos_venta
                    WHERE id_solicitud = @id_solicitud AND NOT COALESCE(eliminado, FALSE)
                    ORDER BY id_proyecto DESC
                    LIMIT 1;", conexion, transaccion))
                {
                    cmdExiste.Parameters.AddWithValue("id_solicitud", idSolicitud);
                    object? enc = cmdExiste.ExecuteScalar();
                    if (enc != null) idExistente = Convert.ToInt32(enc);
                }

                if (idExistente.HasValue)
                {
                    idProyectoResultado = idExistente.Value;
                }
                else
                {
                    DateTime ahora = MemebretePdfService.AhoraMexico();

                    using var cmdInsert = new NpgsqlCommand(@"
                        INSERT INTO proyectos_venta (
                            numero_folio, folio, id_cliente, id_solicitud,
                            nombre_proyecto, sector,
                            monto_cotizado, porcentaje_anticipo, monto_anticipo,
                            razon_social_facturacion,
                            estado_facturacion, estado_venta, etapa_fabricacion,
                            fecha_compromiso_entrega, fecha_creacion, fecha_cierre, eliminado
                        )
                        VALUES (
                            @numero_folio, @folio, @id_cliente, @id_solicitud,
                            @nombre_proyecto, @sector,
                            @monto_cotizado, @porcentaje_anticipo, @monto_anticipo,
                            @razon_social,
                            'PENDIENTE', 'APROBADO', 'Aprobado / Anticipo Recibido',
                            @fecha_compromiso, @ahora, @ahora, FALSE
                        )
                        RETURNING id_proyecto;", conexion, transaccion);

                    cmdInsert.Parameters.AddWithValue("numero_folio", numeroFolioUnico);
                    cmdInsert.Parameters.AddWithValue("folio", folioUnico);
                    cmdInsert.Parameters.AddWithValue("id_cliente", idCliente);
                    cmdInsert.Parameters.AddWithValue("id_solicitud", idSolicitud);
                    cmdInsert.Parameters.AddWithValue("nombre_proyecto", nombreLimpio);
                    cmdInsert.Parameters.AddWithValue("sector", sectorLimpio);
                    cmdInsert.Parameters.AddWithValue("monto_cotizado", montoLimpio);
                    cmdInsert.Parameters.AddWithValue("porcentaje_anticipo", pctLimpio);
                    cmdInsert.Parameters.AddWithValue("monto_anticipo", montoAnticipo);
                    cmdInsert.Parameters.AddWithValue("razon_social", razonLimpia);
                    cmdInsert.Parameters.AddWithValue("ahora", ahora);

                    var pFecha = cmdInsert.Parameters.AddWithValue(
                        "fecha_compromiso",
                        fechaCompromiso.HasValue ? fechaCompromiso.Value.Date : DBNull.Value);
                    pFecha.NpgsqlDbType = NpgsqlDbType.Date;

                    idProyectoResultado = (int)cmdInsert.ExecuteScalar()!;
                }

                using (var cmdSol = new NpgsqlCommand(@"
                    UPDATE solicitudes_contacto
                    SET estado_solicitud = 'APROBADA',
                        atendida = TRUE,
                        folio = @folio
                    WHERE id_solicitud = @id_solicitud;", conexion, transaccion))
                {
                    cmdSol.Parameters.AddWithValue("folio", folioUnico);
                    cmdSol.Parameters.AddWithValue("id_solicitud", idSolicitud);
                    cmdSol.ExecuteNonQuery();
                }

                transaccion.Commit();
            }

            return ObtenerPorId(idProyectoResultado)!;
        }
    }
}
