using System;
using System.Globalization;
using System.Linq;
using Npgsql;
using NpgsqlTypes;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Cierre comercial (APROBADO / RECHAZADO) y avance validado de etapas de fabricación en planta.
    /// </summary>
    public partial class ProyectoVentaService
    {
        public ProyectoVenta? CerrarVenta(int id_proyecto, CerrarVentaProyectoDTO datos)
        {
            string estado = (datos.EstadoVenta ?? "").Trim().ToUpperInvariant();
            if (estado != "APROBADO" && estado != "RECHAZADO")
                throw new ArgumentException("El estado_venta para cerrar debe ser APROBADO o RECHAZADO.");

            var actual = ObtenerPorId(id_proyecto);
            if (actual == null) return null;

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            if (estado == "RECHAZADO")
            {
                using var cmdRechazar = new NpgsqlCommand(@"
                    UPDATE proyectos_venta
                    SET estado_venta = 'RECHAZADO',
                        etapa_fabricacion = 'Cotizado',
                        fecha_cierre = NOW()
                    WHERE id_proyecto = @id_proyecto;", conexion);
                cmdRechazar.Parameters.AddWithValue("id_proyecto", id_proyecto);
                cmdRechazar.ExecuteNonQuery();
                return ObtenerPorId(id_proyecto);
            }

            decimal porcentaje = Math.Round(datos.PorcentajeAnticipo ?? ParametrosProyectoVenta.PorcentajeAnticipoPorDefecto, 2);
            if (porcentaje < 0 || porcentaje > 100)
                throw new ArgumentException("El porcentaje de anticipo debe estar entre 0 y 100.");

            decimal montoAnticipo = Math.Round(actual.MontoCotizado * (porcentaje / 100m), 2);
            string? rfc = string.IsNullOrWhiteSpace(datos.RfcFacturacion)
                ? null
                : datos.RfcFacturacion.Trim().ToUpperInvariant();
            string? razonSocial = string.IsNullOrWhiteSpace(datos.RazonSocialFacturacion)
                ? null
                : datos.RazonSocialFacturacion.Trim();

            if (rfc != null && rfc.Length > ParametrosProyectoVenta.MaxLongitudRfc)
                throw new ArgumentException("El RFC de facturación no puede exceder 20 caracteres.");
            if (razonSocial != null && razonSocial.Length > ParametrosProyectoVenta.MaxLongitudRazonSocial)
                throw new ArgumentException("La razón social no puede exceder 200 caracteres.");

            string? usoCfdi = string.IsNullOrWhiteSpace(datos.UsoCfdi) ? actual.UsoCfdi : datos.UsoCfdi.Trim();
            string? regimenFiscal = string.IsNullOrWhiteSpace(datos.RegimenFiscal) ? actual.RegimenFiscal : datos.RegimenFiscal.Trim();

            DateTime? fechaCompromiso = null;
            if (!string.IsNullOrWhiteSpace(datos.FechaCompromisoEntrega))
            {
                if (!DateTime.TryParseExact(
                        datos.FechaCompromisoEntrega.Trim(),
                        "yyyy-MM-dd",
                        CultureInfo.InvariantCulture,
                        DateTimeStyles.None,
                        out DateTime fechaParseada) &&
                    !DateTime.TryParse(datos.FechaCompromisoEntrega.Trim(), out fechaParseada))
                {
                    throw new ArgumentException("La fecha compromiso de entrega no tiene un formato válido (YYYY-MM-DD).");
                }
                fechaCompromiso = fechaParseada.Date;
            }

            string nuevaEtapa = actual.EtapaFabricacion == "Cotizado" || string.IsNullOrWhiteSpace(actual.EtapaFabricacion)
                ? "Aprobado / Anticipo Recibido"
                : actual.EtapaFabricacion;

            using (var cmdAprobar = new NpgsqlCommand(@"
                UPDATE proyectos_venta
                SET estado_venta = 'APROBADO',
                    etapa_fabricacion = @etapa_fabricacion,
                    porcentaje_anticipo = @porcentaje_anticipo,
                    monto_anticipo = @monto_anticipo,
                    rfc_facturacion = @rfc_facturacion,
                    razon_social_facturacion = @razon_social_facturacion,
                    uso_cfdi = COALESCE(@uso_cfdi, uso_cfdi),
                    regimen_fiscal = COALESCE(@regimen_fiscal, regimen_fiscal),
                    estado_facturacion = COALESCE(NULLIF(estado_facturacion, ''), 'PENDIENTE'),
                    fecha_compromiso_entrega = @fecha_compromiso_entrega,
                    fecha_cierre = COALESCE(fecha_cierre, NOW())
                WHERE id_proyecto = @id_proyecto;", conexion))
            {
                cmdAprobar.Parameters.AddWithValue("id_proyecto", id_proyecto);
                cmdAprobar.Parameters.AddWithValue("etapa_fabricacion", nuevaEtapa);
                cmdAprobar.Parameters.AddWithValue("porcentaje_anticipo", porcentaje);
                cmdAprobar.Parameters.AddWithValue("monto_anticipo", montoAnticipo);
                cmdAprobar.Parameters.AddWithValue("rfc_facturacion", (object?)rfc ?? DBNull.Value);
                cmdAprobar.Parameters.AddWithValue("razon_social_facturacion", (object?)razonSocial ?? DBNull.Value);
                cmdAprobar.Parameters.AddWithValue("uso_cfdi", (object?)usoCfdi ?? DBNull.Value);
                cmdAprobar.Parameters.AddWithValue("regimen_fiscal", (object?)regimenFiscal ?? DBNull.Value);

                var pFecha = cmdAprobar.Parameters.AddWithValue(
                    "fecha_compromiso_entrega",
                    fechaCompromiso.HasValue ? fechaCompromiso.Value : DBNull.Value);
                pFecha.NpgsqlDbType = NpgsqlDbType.Date;

                cmdAprobar.ExecuteNonQuery();
            }

            if (actual.IdCliente != null && !string.IsNullOrWhiteSpace(rfc))
            {
                using var actRfc = new NpgsqlCommand(@"
                    UPDATE clientes
                    SET rfc_cliente = COALESCE(NULLIF(rfc_cliente, ''), @rfc)
                    WHERE id_cliente = @id_cliente;", conexion);
                actRfc.Parameters.AddWithValue("rfc", rfc);
                actRfc.Parameters.AddWithValue("id_cliente", actual.IdCliente.Value);
                actRfc.ExecuteNonQuery();
            }

            return ObtenerPorId(id_proyecto);
        }

        public ProyectoVenta? ActualizarEtapa(int id_proyecto, string? etapaFabricacion)
        {
            if (string.IsNullOrWhiteSpace(etapaFabricacion))
                throw new ArgumentException("Selecciona una etapa de fabricación válida.");

            string limpia = etapaFabricacion.Trim();
            var etapaExacta = EtapasValidas.FirstOrDefault(
                e => string.Equals(e, limpia, StringComparison.OrdinalIgnoreCase));
            if (etapaExacta == null)
                throw new ArgumentException("La etapa de fabricación indicada no pertenece al catálogo válido.");

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            if (string.Equals(etapaExacta, "Entregado", StringComparison.OrdinalIgnoreCase))
            {
                using var cmdVerificar = new NpgsqlCommand(@"
                    SELECT COALESCE(acta_entrega_generada, FALSE)
                    FROM proyectos_venta
                    WHERE id_proyecto = @id_proyecto AND NOT COALESCE(eliminado, FALSE);", conexion);
                cmdVerificar.Parameters.AddWithValue("id_proyecto", id_proyecto);
                object? valorActa = cmdVerificar.ExecuteScalar();
                if (valorActa == null)
                    return null;

                bool tieneActa = Convert.ToBoolean(valorActa);
                if (!tieneActa)
                {
                    throw new ArgumentException(
                        "No se puede marcar como Entregado sin generar antes el Acta de Entrega Logística firmada.");
                }
            }

            using var comando = new NpgsqlCommand(@"
                UPDATE proyectos_venta
                SET etapa_fabricacion = @etapa_fabricacion
                WHERE id_proyecto = @id_proyecto;", conexion);
            comando.Parameters.AddWithValue("etapa_fabricacion", etapaExacta);
            comando.Parameters.AddWithValue("id_proyecto", id_proyecto);

            return comando.ExecuteNonQuery() > 0 ? ObtenerPorId(id_proyecto) : null;
        }
    }
}
