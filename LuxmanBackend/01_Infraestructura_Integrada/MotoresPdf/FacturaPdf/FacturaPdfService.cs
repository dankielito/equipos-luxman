using System;
using System.IO;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using LuxmanErp.Infraestructura.Parametros;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Motor QuestPDF para generar el Comprobante Fiscal Comercial / Factura en PDF
    /// con membrete corporativo de Equipos Inoxidables Luxman.
    /// </summary>
    public partial class FacturaPdfService
    {
        private static readonly string RutaHeader =
            MemebretePdfService.ResolverRutaMembrete(ParametrosPdf.ArchivoHeaderMembrete);
        private static readonly string RutaFooter =
            MemebretePdfService.ResolverRutaMembrete(ParametrosPdf.ArchivoFooterMembrete);

        private record DatosFacturaCalculados(
            DateTime FechaEmision,
            string FolioFactura,
            string FolioProyecto,
            string RfcReceptor,
            string RazonReceptor,
            string UsoCfdi,
            string RegimenReceptor,
            string MetodoCodigo,
            string MetodoDescripcion,
            string FormaPago,
            bool EsAnticipo,
            decimal Subtotal,
            decimal Iva,
            decimal Total,
            decimal SaldoBasePendiente,
            string DescripcionConcepto,
            string EtiquetaAlcance);

        public byte[] GenerarPdfFactura(ProyectoVenta proyecto)
        {
            var datos = PrepararDatosFactura(proyecto);

            return Document.Create(contenedor =>
            {
                contenedor.Page(pagina =>
                {
                    pagina.Size(PageSizes.Letter);
                    pagina.MarginHorizontal(32);
                    pagina.MarginVertical(18);
                    pagina.DefaultTextStyle(e => e.FontSize(9f).FontColor(ParametrosPdf.ColorTextoBase));

                    pagina.Header().Column(enc => ComponerEncabezado(enc, datos));

                    pagina.Content().PaddingVertical(8).Column(cuerpo =>
                    {
                        cuerpo.Spacing(8);
                        ComponerEmisorReceptorYCondiciones(cuerpo, datos);
                        ComponerTablaConceptos(cuerpo, datos);
                        ComponerResumenControlYTotales(cuerpo, proyecto, datos);
                        ComponerCadenaControl(cuerpo, datos);
                    });

                    pagina.Footer().Column(pie => ComponerPie(pie, datos.FechaEmision));
                });
            }).GeneratePdf();
        }

        private static DatosFacturaCalculados PrepararDatosFactura(ProyectoVenta proyecto)
        {
            DateTime fechaEmision = proyecto.FechaFacturacion ?? MemebretePdfService.AhoraMexico();
            string folioFactura = string.IsNullOrWhiteSpace(proyecto.FolioFactura)
                ? $"FAC-{fechaEmision.Year}-{Math.Max(1, proyecto.NumeroFolio):D3}"
                : proyecto.FolioFactura;

            string folioProyecto = string.IsNullOrWhiteSpace(proyecto.CodigoFolio)
                ? ProyectoVentaService.FormatearCodigoFolio(proyecto.NumeroFolio, proyecto.FechaCreacion)
                : proyecto.CodigoFolio;

            string rfcReceptor = string.IsNullOrWhiteSpace(proyecto.RfcFacturacion)
                ? ParametrosPdf.RfcGenericoNacional
                : proyecto.RfcFacturacion;
            string razonReceptor = string.IsNullOrWhiteSpace(proyecto.RazonSocialFacturacion)
                ? (proyecto.NombreCliente ?? "Público en General")
                : proyecto.RazonSocialFacturacion;
            string usoCfdi = string.IsNullOrWhiteSpace(proyecto.UsoCfdi)
                ? "I08 - Otra maquinaria y equipo"
                : proyecto.UsoCfdi;
            string regimenReceptor = string.IsNullOrWhiteSpace(proyecto.RegimenFiscal)
                ? "601 - General de Ley Personas Morales"
                : proyecto.RegimenFiscal;

            string metodoCodigo = (proyecto.MetodoPago ?? "PUE").Trim().ToUpperInvariant();
            string metodoDescripcion = metodoCodigo == "PPD"
                ? "PPD - Pago en parcialidades o diferido"
                : "PUE - Pago en una sola exhibición";
            string formaPago = string.IsNullOrWhiteSpace(proyecto.FormaPago)
                ? "03 - Transferencia electrónica"
                : proyecto.FormaPago;

            bool esAnticipo = string.Equals(proyecto.EstadoFacturacion, "ANTICIPO_FACTURADO", StringComparison.OrdinalIgnoreCase);

            decimal subtotal = proyecto.SubtotalFactura > 0m
                ? proyecto.SubtotalFactura
                : (esAnticipo ? proyecto.MontoAnticipo : proyecto.MontoCotizado);
            decimal iva = proyecto.IvaFactura > 0m
                ? proyecto.IvaFactura
                : Math.Round(subtotal * ParametrosPdf.TasaIva, 2);
            decimal total = proyecto.TotalFactura > 0m
                ? proyecto.TotalFactura
                : Math.Round(subtotal + iva, 2);

            decimal saldoBasePendiente = esAnticipo
                ? Math.Max(0m, Math.Round(proyecto.MontoCotizado - subtotal, 2))
                : 0m;

            string descripcionConcepto = esAnticipo
                ? $"Anticipo comercial ({FormatearDecimal(proyecto.PorcentajeAnticipo, 0)}%) para fabricación de equipo en acero inoxidable: {proyecto.NombreProyecto} • Sector {proyecto.Sector} (Ref. {folioProyecto})"
                : $"Fabricación y suministro de equipo de proceso en acero inoxidable: {proyecto.NombreProyecto} • Sector {proyecto.Sector} (Ref. {folioProyecto})";

            string etiquetaAlcance = esAnticipo
                ? $"ANTICIPO FACTURADO ({FormatearDecimal(proyecto.PorcentajeAnticipo, 0)}%)"
                : "FACTURADO AL 100% (LIQUIDACIÓN TOTAL)";

            return new DatosFacturaCalculados(
                fechaEmision, folioFactura, folioProyecto, rfcReceptor, razonReceptor,
                usoCfdi, regimenReceptor, metodoCodigo, metodoDescripcion, formaPago,
                esAnticipo, subtotal, iva, total, saldoBasePendiente, descripcionConcepto, etiquetaAlcance);
        }
    }
}
