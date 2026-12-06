using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Npgsql;
using NpgsqlTypes;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Inserción transaccional de los 40 proyectos históricos 2025-2026 y sus actas de entrega logística.
    /// </summary>
    public partial class HistoricoComercialSeeder
    {
        private static void InsertarHistoricoProyectosYActas(
            NpgsqlConnection conexion,
            NpgsqlTransaction transaccion,
            Dictionary<string, (int Id, string Rfc)> idsPorCliente)
        {
            var historico = ObtenerProyectosSemilla2025()
                .Concat(ObtenerProyectosSemilla2026());

            var foliosOcupadosProy = new HashSet<int>();
            using (var cmdOcc = new NpgsqlCommand("SELECT DISTINCT numero_folio FROM proyectos_venta WHERE NOT COALESCE(eliminado, FALSE);", conexion, transaccion))
            {
                using var r = cmdOcc.ExecuteReader();
                while (r.Read()) foliosOcupadosProy.Add(r.GetInt32(0));
            }

            var foliosOcupadosActa = new HashSet<int>();
            using (var cmdOccA = new NpgsqlCommand("SELECT DISTINCT numero_folio FROM actas_entrega WHERE NOT COALESCE(eliminado, FALSE);", conexion, transaccion))
            {
                using var r = cmdOccA.ExecuteReader();
                while (r.Read()) foliosOcupadosActa.Add(r.GetInt32(0));
            }

            int folioActaCursor = 1;
            foreach (var p in historico)
            {
                int folioAsignado = p.Folio;
                while (foliosOcupadosProy.Contains(folioAsignado)) folioAsignado++;
                foliosOcupadosProy.Add(folioAsignado);

                var infoCliente = idsPorCliente[p.ClienteClave];
                decimal montoAnticipo = p.EstadoVenta == "APROBADO"
                    ? Math.Round(p.MontoCotizado * (p.PorcentajeAnticipo / 100m), 2)
                    : 0m;

                bool estaFacturado = p.EstadoFacturacion == "FACTURADO_TOTAL" || p.EstadoFacturacion == "ANTICIPO_FACTURADO";
                decimal subtotalFactura = 0m;
                decimal ivaFactura = 0m;
                decimal totalFactura = 0m;

                if (estaFacturado)
                {
                    subtotalFactura = p.EstadoFacturacion == "ANTICIPO_FACTURADO" ? montoAnticipo : p.MontoCotizado;
                    ivaFactura = Math.Round(subtotalFactura * ParametrosSeeder.TasaIva, 2);
                    totalFactura = Math.Round(subtotalFactura + ivaFactura, 2);
                }

                DateTime fechaCreacion = DateTime.Parse(p.FechaCreacion, CultureInfo.InvariantCulture);
                DateTime? fechaCierre = p.FechaCierre != null ? DateTime.Parse(p.FechaCierre, CultureInfo.InvariantCulture) : null;
                DateTime? fechaCompromiso = p.FechaCompromiso != null ? DateTime.Parse(p.FechaCompromiso, CultureInfo.InvariantCulture).Date : null;
                DateTime? fechaFacturacion = p.FechaFacturacion != null ? DateTime.Parse(p.FechaFacturacion, CultureInfo.InvariantCulture) : null;

                int idProyectoInsertado;
                using (var cmdProy = new NpgsqlCommand(@"
                    INSERT INTO proyectos_venta (
                        numero_folio, id_cliente, nombre_proyecto, sector,
                        monto_cotizado, porcentaje_anticipo, monto_anticipo,
                        rfc_facturacion, razon_social_facturacion,
                        uso_cfdi, regimen_fiscal, metodo_pago, forma_pago,
                        subtotal_factura, iva_factura, total_factura,
                        estado_facturacion, folio_factura, fecha_facturacion,
                        estado_venta, etapa_fabricacion,
                        fecha_compromiso_entrega, fecha_creacion, fecha_cierre, eliminado
                    )
                    VALUES (
                        @folio, @id_cliente, @nombre, @sector,
                        @monto_cotizado, @pct_anticipo, @monto_anticipo,
                        @rfc, @razon,
                        @uso_cfdi, @regimen_fiscal, @metodo_pago, @forma_pago,
                        @subtotal, @iva, @total,
                        @estado_facturacion, @folio_factura, @fecha_facturacion,
                        @estado, @etapa,
                        @fecha_comp, @fecha_creacion, @fecha_cierre, FALSE
                    )
                    RETURNING id_proyecto;", conexion, transaccion))
                {
                    cmdProy.Parameters.AddWithValue("folio", folioAsignado);
                    cmdProy.Parameters.AddWithValue("id_cliente", infoCliente.Id);
                    cmdProy.Parameters.AddWithValue("nombre", p.NombreProyecto);
                    cmdProy.Parameters.AddWithValue("sector", p.Sector);
                    cmdProy.Parameters.AddWithValue("monto_cotizado", p.MontoCotizado);
                    cmdProy.Parameters.AddWithValue("pct_anticipo", p.PorcentajeAnticipo);
                    cmdProy.Parameters.AddWithValue("monto_anticipo", montoAnticipo);
                    cmdProy.Parameters.AddWithValue("rfc", p.EstadoVenta == "APROBADO" ? (object)infoCliente.Rfc : DBNull.Value);
                    cmdProy.Parameters.AddWithValue("razon", p.EstadoVenta == "APROBADO" ? (object)p.ClienteClave : DBNull.Value);

                    cmdProy.Parameters.AddWithValue("uso_cfdi", estaFacturado ? (object)ParametrosSeeder.UsoCfdiSemilla : DBNull.Value);
                    cmdProy.Parameters.AddWithValue("regimen_fiscal", estaFacturado ? (object)ParametrosSeeder.RegimenFiscalSemilla : DBNull.Value);
                    cmdProy.Parameters.AddWithValue("metodo_pago", estaFacturado ? (object)(p.MetodoPago ?? ParametrosSeeder.MetodoPagoPorDefecto) : DBNull.Value);
                    cmdProy.Parameters.AddWithValue("forma_pago", estaFacturado ? (object)ParametrosSeeder.FormaPagoSemilla : DBNull.Value);
                    cmdProy.Parameters.AddWithValue("subtotal", subtotalFactura);
                    cmdProy.Parameters.AddWithValue("iva", ivaFactura);
                    cmdProy.Parameters.AddWithValue("total", totalFactura);
                    cmdProy.Parameters.AddWithValue("estado_facturacion", p.EstadoFacturacion);
                    cmdProy.Parameters.AddWithValue("folio_factura", (object?)p.FolioFactura ?? DBNull.Value);
                    cmdProy.Parameters.AddWithValue("fecha_facturacion", fechaFacturacion.HasValue ? fechaFacturacion.Value : DBNull.Value);

                    cmdProy.Parameters.AddWithValue("estado", p.EstadoVenta);
                    cmdProy.Parameters.AddWithValue("etapa", p.EtapaFabricacion);

                    var pComp = cmdProy.Parameters.AddWithValue("fecha_comp", fechaCompromiso.HasValue ? fechaCompromiso.Value : DBNull.Value);
                    pComp.NpgsqlDbType = NpgsqlDbType.Date;

                    cmdProy.Parameters.AddWithValue("fecha_creacion", fechaCreacion);
                    cmdProy.Parameters.AddWithValue("fecha_cierre", fechaCierre.HasValue ? fechaCierre.Value : DBNull.Value);

                    idProyectoInsertado = (int)cmdProy.ExecuteScalar()!;
                }

                if (p.EtapaFabricacion == "Entregado" && p.ReceptorActa != null && fechaCompromiso.HasValue)
                {
                    while (foliosOcupadosActa.Contains(folioActaCursor)) folioActaCursor++;
                    int folioActaAsignado = folioActaCursor++;
                    foliosOcupadosActa.Add(folioActaAsignado);

                    DateTime fechaEntregaReal = fechaCompromiso.Value.AddHours(13).AddMinutes(30);
                    using var cmdActa = new NpgsqlCommand(@"
                        INSERT INTO actas_entrega (
                            numero_folio, id_proyecto, nombre_receptor, puesto_receptor,
                            observaciones, firma_base64, fecha_entrega, eliminado
                        )
                        VALUES (
                            @folio_acta, @id_proyecto, @receptor, @puesto,
                            @obs, @firma, @fecha_entrega, FALSE
                        );", conexion, transaccion);
                    cmdActa.Parameters.AddWithValue("folio_acta", folioActaAsignado);
                    cmdActa.Parameters.AddWithValue("id_proyecto", idProyectoInsertado);
                    cmdActa.Parameters.AddWithValue("receptor", p.ReceptorActa);
                    cmdActa.Parameters.AddWithValue("puesto", (object?)p.PuestoActa ?? DBNull.Value);
                    cmdActa.Parameters.AddWithValue("obs", (object?)p.ObservacionesActa ?? DBNull.Value);
                    cmdActa.Parameters.AddWithValue("firma", ParametrosSeeder.FirmaHistoricaBase64);
                    cmdActa.Parameters.AddWithValue("fecha_entrega", fechaEntregaReal);
                    cmdActa.ExecuteNonQuery();
                }
            }
        }
    }
}
