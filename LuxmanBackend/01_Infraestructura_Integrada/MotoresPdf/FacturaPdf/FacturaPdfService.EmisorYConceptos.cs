using System;
using System.IO;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Encabezado membretado, bloques fiscales de Emisor/Receptor, condiciones de pago
    /// y tabla SAT de conceptos facturados.
    /// </summary>
    public partial class FacturaPdfService
    {
        private static void ComponerEncabezado(ColumnDescriptor enc, DatosFacturaCalculados d)
        {
            if (File.Exists(RutaHeader))
                enc.Item().Image(RutaHeader).FitWidth();
            else
                enc.Item().Text(ParametrosPdf.RazonSocialEmisor).FontSize(20).Bold().FontColor(ParametrosPdf.ColorPrimario);

            enc.Item().PaddingTop(6).Row(fila =>
            {
                fila.RelativeItem().Column(col =>
                {
                    col.Item().Text("FACTURA / COMPROBANTE FISCAL COMERCIAL")
                        .FontSize(14.5f).Bold().FontColor(ParametrosPdf.ColorPrimario);
                    col.Item().Text("Equipos Inoxidables Luxman • Ingeniería y Fabricación Sanitaria")
                        .FontSize(8.8f).FontColor(ParametrosPdf.ColorTextoGris);
                    col.Item().PaddingTop(2).Text("Tipo de Comprobante: I - Ingreso  •  Moneda: MXN - Peso Mexicano")
                        .FontSize(8f).FontColor(ParametrosPdf.ColorTextoGris);
                });

                fila.ConstantItem(188).Border(1).BorderColor(ParametrosPdf.ColorPrimario).Column(col =>
                {
                    col.Item().Background(ParametrosPdf.ColorPrimario).PaddingVertical(2.5f).AlignCenter()
                        .Text("FOLIO DE FACTURA").FontSize(8f).Bold().FontColor(Colors.White);
                    col.Item().PaddingTop(2).AlignCenter()
                        .Text(d.FolioFactura).FontSize(12.5f).Bold().FontColor(ParametrosPdf.ColorPrimario);
                    col.Item().PaddingHorizontal(8).PaddingVertical(3f).Column(det =>
                    {
                        det.Item().Row(r =>
                        {
                            r.RelativeItem().Text("Emisión:").FontSize(7.8f).FontColor(ParametrosPdf.ColorTextoGris);
                            r.RelativeItem().AlignRight().Text($"{FormatearFechaCorta(d.FechaEmision)} {d.FechaEmision:HH:mm}").FontSize(7.8f);
                        });
                        det.Item().Row(r =>
                        {
                            r.RelativeItem().Text("Proyecto:").FontSize(7.8f).FontColor(ParametrosPdf.ColorTextoGris);
                            r.RelativeItem().AlignRight().Text(d.FolioProyecto).FontSize(7.8f).Bold();
                        });
                    });
                });
            });

            enc.Item().PaddingTop(5).LineHorizontal(1.2f).LineColor(ParametrosPdf.ColorPrimario);
        }

        private static void ComponerEmisorReceptorYCondiciones(ColumnDescriptor cuerpo, DatosFacturaCalculados d)
        {
            cuerpo.Item().Row(fila =>
            {
                fila.RelativeItem().Border(0.75f).BorderColor(ParametrosPdf.ColorBordeTabla).Column(col =>
                {
                    col.Item().Background(ParametrosPdf.ColorFondoSuave).PaddingHorizontal(8).PaddingVertical(4)
                        .Text("DATOS DEL EMISOR").FontSize(8f).Bold().FontColor(ParametrosPdf.ColorPrimario);
                    col.Item().Padding(7).Column(datos =>
                    {
                        datos.Spacing(2);
                        datos.Item().Text(ParametrosPdf.RazonSocialEmisor).Bold().FontSize(9.2f);
                        datos.Item().Text($"Dirección: {ParametrosPdf.NombreDirectorIngenieria}").FontSize(8.3f).FontColor(ParametrosPdf.ColorTextoGris);
                        datos.Item().Text(ParametrosPdf.RegimenFiscalEmisor).FontSize(8.2f);
                        datos.Item().Text(ParametrosPdf.LugarExpedicionEmisor).FontSize(8.2f);
                    });
                });

                fila.ConstantItem(10);

                fila.RelativeItem(1.25f).Border(0.75f).BorderColor(ParametrosPdf.ColorBordeTabla).Column(col =>
                {
                    col.Item().Background(ParametrosPdf.ColorFondoSuave).PaddingHorizontal(8).PaddingVertical(4)
                        .Text("DATOS FISCALES DEL RECEPTOR").FontSize(8f).Bold().FontColor(ParametrosPdf.ColorPrimario);
                    col.Item().Padding(7).Column(datos =>
                    {
                        datos.Spacing(2);
                        datos.Item().Text(d.RazonReceptor).Bold().FontSize(9.5f);
                        datos.Item().Text($"RFC: {d.RfcReceptor}").Bold().FontSize(8.5f).FontColor(ParametrosPdf.ColorPrimario);
                        datos.Item().Text($"Régimen Fiscal: {d.RegimenReceptor}").FontSize(8.2f);
                        datos.Item().Text($"Uso de CFDI: {d.UsoCfdi}").FontSize(8.2f);
                    });
                });
            });

            cuerpo.Item().Background(ParametrosPdf.ColorFondoNota).Border(0.75f).BorderColor(ParametrosPdf.ColorBordeTabla).Padding(6).Row(fila =>
            {
                fila.RelativeItem(1.2f).Column(col =>
                {
                    col.Item().Text("MÉTODO DE PAGO").FontSize(7f).Bold().FontColor(ParametrosPdf.ColorSecundario);
                    col.Item().Text(d.MetodoDescripcion).FontSize(8.3f).SemiBold();
                });
                fila.RelativeItem(1.1f).Column(col =>
                {
                    col.Item().Text("FORMA DE PAGO").FontSize(7f).Bold().FontColor(ParametrosPdf.ColorSecundario);
                    col.Item().Text(d.FormaPago).FontSize(8.3f).SemiBold();
                });
                fila.RelativeItem(1.1f).Column(col =>
                {
                    col.Item().Text("ESTADO / ALCANCE").FontSize(7f).Bold().FontColor(ParametrosPdf.ColorSecundario);
                    col.Item().Text(d.EtiquetaAlcance).FontSize(8.2f).Bold()
                        .FontColor(d.EsAnticipo ? "#0369A1" : "#15803D");
                });
            });
        }

        private static void ComponerTablaConceptos(ColumnDescriptor cuerpo, DatosFacturaCalculados d)
        {
            cuerpo.Item().Table(tabla =>
            {
                tabla.ColumnsDefinition(cols =>
                {
                    cols.ConstantColumn(58);
                    cols.ConstantColumn(36);
                    cols.ConstantColumn(54);
                    cols.RelativeColumn(4.2f);
                    cols.RelativeColumn(1.4f);
                    cols.RelativeColumn(1.4f);
                });

                tabla.Header(cab =>
                {
                    cab.Cell().Element(CeldaEncabezado).Text("CLAVE SAT");
                    cab.Cell().Element(CeldaEncabezado).AlignCenter().Text("CANT.");
                    cab.Cell().Element(CeldaEncabezado).AlignCenter().Text("UNIDAD");
                    cab.Cell().Element(CeldaEncabezado).Text("DESCRIPCIÓN DEL CONCEPTO");
                    cab.Cell().Element(CeldaEncabezado).AlignRight().Text("VALOR UNIT.");
                    cab.Cell().Element(CeldaEncabezado).AlignRight().Text("IMPORTE");
                });

                tabla.Cell().Element(CeldaDetalle).Text(ParametrosPdf.ClaveProdServSat).FontSize(8.2f);
                tabla.Cell().Element(CeldaDetalle).AlignCenter().Text("1.00").FontSize(8.5f);
                tabla.Cell().Element(CeldaDetalle).AlignCenter().Text(ParametrosPdf.ClaveUnidadSatPieza).FontSize(8.2f);
                tabla.Cell().Element(CeldaDetalle).Column(col =>
                {
                    col.Item().Text(d.DescripcionConcepto).SemiBold().FontSize(8.8f);
                    col.Item().PaddingTop(2).Text("Objeto de impuesto: 02 - Sí objeto de impuesto (IVA Trasladado Tasa 16.00%)")
                        .FontSize(7.6f).FontColor(ParametrosPdf.ColorTextoGris);
                });
                tabla.Cell().Element(CeldaDetalle).AlignRight().Text(FormatearMoneda(d.Subtotal)).FontSize(8.8f);
                tabla.Cell().Element(CeldaDetalle).AlignRight().Text(FormatearMoneda(d.Subtotal)).Bold().FontSize(8.8f);
            });
        }
    }
}
