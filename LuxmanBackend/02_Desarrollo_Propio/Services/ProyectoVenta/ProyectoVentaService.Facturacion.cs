using System;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Registro fiscal CFDI, cálculo de Subtotal + IVA (16%) + Total y asignación de folio FAC-YYYY-NNN.
    /// </summary>
    public partial class ProyectoVentaService
    {
        public ProyectoVenta? Facturar(int id_proyecto, FacturarProyectoDTO datos)
        {
            var actual = ObtenerPorId(id_proyecto);
            if (actual == null) return null;

            if (!string.Equals(actual.EstadoVenta, "APROBADO", StringComparison.OrdinalIgnoreCase))
                throw new ArgumentException("Únicamente se pueden facturar proyectos con estado APROBADO.");

            string? rfc = string.IsNullOrWhiteSpace(datos.RfcFacturacion)
                ? actual.RfcFacturacion
                : datos.RfcFacturacion.Trim().ToUpperInvariant();
            if (string.IsNullOrWhiteSpace(rfc))
                throw new ArgumentException("El RFC de facturación es obligatorio para emitir la factura.");
            if (rfc.Length > ParametrosProyectoVenta.MaxLongitudRfc)
                throw new ArgumentException("El RFC de facturación no puede exceder 20 caracteres.");

            string? razonSocial = string.IsNullOrWhiteSpace(datos.RazonSocialFacturacion)
                ? (actual.RazonSocialFacturacion ?? actual.NombreCliente)
                : datos.RazonSocialFacturacion.Trim();
            if (string.IsNullOrWhiteSpace(razonSocial))
                throw new ArgumentException("La razón social del receptor es obligatoria para emitir la factura.");
            if (razonSocial.Length > ParametrosProyectoVenta.MaxLongitudRazonSocial)
                throw new ArgumentException("La razón social no puede exceder 200 caracteres.");

            string usoCfdi = string.IsNullOrWhiteSpace(datos.UsoCfdi)
                ? ParametrosProyectoVenta.UsoCfdiPorDefecto
                : datos.UsoCfdi.Trim();
            if (usoCfdi.Length > ParametrosProyectoVenta.MaxLongitudUsoCfdi)
                usoCfdi = usoCfdi.Substring(0, ParametrosProyectoVenta.MaxLongitudUsoCfdi);

            string regimenFiscal = string.IsNullOrWhiteSpace(datos.RegimenFiscal)
                ? ParametrosProyectoVenta.RegimenFiscalPorDefecto
                : datos.RegimenFiscal.Trim();
            if (regimenFiscal.Length > ParametrosProyectoVenta.MaxLongitudRegimenFiscal)
                regimenFiscal = regimenFiscal.Substring(0, ParametrosProyectoVenta.MaxLongitudRegimenFiscal);

            string metodoEntrada = string.IsNullOrWhiteSpace(datos.MetodoPago)
                ? ParametrosProyectoVenta.MetodoPagoPue
                : datos.MetodoPago.Trim().ToUpperInvariant();
            string metodoPago = metodoEntrada.StartsWith(ParametrosProyectoVenta.MetodoPagoPpd, StringComparison.OrdinalIgnoreCase)
                ? ParametrosProyectoVenta.MetodoPagoPpd
                : ParametrosProyectoVenta.MetodoPagoPue;

            string formaPago = string.IsNullOrWhiteSpace(datos.FormaPago)
                ? ParametrosProyectoVenta.FormaPagoPorDefecto
                : datos.FormaPago.Trim();
            if (formaPago.Length > ParametrosProyectoVenta.MaxLongitudFormaPago)
                formaPago = formaPago.Substring(0, ParametrosProyectoVenta.MaxLongitudFormaPago);

            string estadoFacturacion = string.IsNullOrWhiteSpace(datos.EstadoFacturacion)
                ? ParametrosProyectoVenta.EstadoFacturacionTotal
                : datos.EstadoFacturacion.Trim().ToUpperInvariant();

            if (estadoFacturacion != ParametrosProyectoVenta.EstadoFacturacionAnticipo &&
                estadoFacturacion != ParametrosProyectoVenta.EstadoFacturacionTotal)
            {
                throw new ArgumentException("El estado_facturacion debe ser ANTICIPO_FACTURADO o FACTURADO_TOTAL.");
            }

            decimal subtotal;
            if (estadoFacturacion == ParametrosProyectoVenta.EstadoFacturacionAnticipo)
            {
                if (actual.MontoAnticipo <= 0m)
                    throw new ArgumentException("Este proyecto no tiene un monto de anticipo mayor a $0. Factura el 100% del proyecto o registra el anticipo.");
                subtotal = Math.Round(actual.MontoAnticipo, 2);
            }
            else
            {
                subtotal = Math.Round(actual.MontoCotizado, 2);
            }

            decimal iva = Math.Round(subtotal * ParametrosProyectoVenta.TasaIva, 2);
            decimal total = Math.Round(subtotal + iva, 2);
            DateTime ahora = MemebretePdfService.AhoraMexico();

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using (var transaccion = conexion.BeginTransaction())
            {
                string folioFactura = !string.IsNullOrWhiteSpace(actual.FolioFactura)
                    ? actual.FolioFactura.Trim()
                    : ObtenerSiguienteFolioFactura(conexion, ahora.Year, transaccion);

                using (var cmdFact = new NpgsqlCommand(@"
                    UPDATE proyectos_venta
                    SET rfc_facturacion = @rfc,
                        razon_social_facturacion = @razon_social,
                        uso_cfdi = @uso_cfdi,
                        regimen_fiscal = @regimen_fiscal,
                        metodo_pago = @metodo_pago,
                        forma_pago = @forma_pago,
                        subtotal_factura = @subtotal,
                        iva_factura = @iva,
                        total_factura = @total,
                        estado_facturacion = @estado_facturacion,
                        folio_factura = @folio_factura,
                        fecha_facturacion = @fecha_facturacion
                    WHERE id_proyecto = @id_proyecto;", conexion, transaccion))
                {
                    cmdFact.Parameters.AddWithValue("id_proyecto", id_proyecto);
                    cmdFact.Parameters.AddWithValue("rfc", rfc);
                    cmdFact.Parameters.AddWithValue("razon_social", razonSocial);
                    cmdFact.Parameters.AddWithValue("uso_cfdi", usoCfdi);
                    cmdFact.Parameters.AddWithValue("regimen_fiscal", regimenFiscal);
                    cmdFact.Parameters.AddWithValue("metodo_pago", metodoPago);
                    cmdFact.Parameters.AddWithValue("forma_pago", formaPago);
                    cmdFact.Parameters.AddWithValue("subtotal", subtotal);
                    cmdFact.Parameters.AddWithValue("iva", iva);
                    cmdFact.Parameters.AddWithValue("total", total);
                    cmdFact.Parameters.AddWithValue("estado_facturacion", estadoFacturacion);
                    cmdFact.Parameters.AddWithValue("folio_factura", folioFactura);
                    cmdFact.Parameters.AddWithValue("fecha_facturacion", ahora);
                    cmdFact.ExecuteNonQuery();
                }

                if (actual.IdCliente != null && !string.IsNullOrWhiteSpace(rfc))
                {
                    using var actRfc = new NpgsqlCommand(@"
                        UPDATE clientes
                        SET rfc_cliente = COALESCE(NULLIF(rfc_cliente, ''), @rfc)
                        WHERE id_cliente = @id_cliente;", conexion, transaccion);
                    actRfc.Parameters.AddWithValue("rfc", rfc);
                    actRfc.Parameters.AddWithValue("id_cliente", actual.IdCliente.Value);
                    actRfc.ExecuteNonQuery();
                }

                transaccion.Commit();
            }

            return ObtenerPorId(id_proyecto);
        }
    }
}
