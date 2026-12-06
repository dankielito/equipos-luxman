using System;
using System.Globalization;
using System.IO;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using LuxmanErp.Infraestructura.Parametros;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Control comercial de anticipo, desglose fiscal Subtotal/IVA/Total, cadena informativa,
    /// pie de página membretado y formateadores auxiliares de FacturaPdfService.
    /// </summary>
    public partial class FacturaPdfService
    {
        private static void ComponerResumenControlYTotales(
            ColumnDescriptor cuerpo,
            ProyectoVenta proyecto,
            DatosFacturaCalculados d)
        {
            cuerpo.Item().PaddingTop(4).Row(fila =>
            {
                fila.RelativeItem(1.45f).Border(0.75f).BorderColor(ParametrosPdf.ColorBordeTabla).Padding(8).Column(col =>
                {
                    col.Spacing(3);
                    col.Item().Text("CONTROL COMERCIAL DEL PROYECTO Y ANTICIPO")
                        .FontSize(8f).Bold().FontColor(ParametrosPdf.ColorPrimario);

                    col.Item().Row(r =>
                    {
                        r.RelativeItem().Text("Monto base cotizado del proyecto (sin IVA):").FontSize(8.2f).FontColor(ParametrosPdf.ColorTextoGris);
                        r.ConstantItem(95).AlignRight().Text(FormatearMoneda(proyecto.MontoCotizado)).SemiBold().FontSize(8.2f);
                    });

                    col.Item().Row(r =>
                    {
                        r.RelativeItem().Text($"Anticipo comercial pactado ({FormatearDecimal(proyecto.PorcentajeAnticipo, 0)}%):").FontSize(8.2f).FontColor(ParametrosPdf.ColorTextoGris);
                        r.ConstantItem(95).AlignRight().Text(FormatearMoneda(proyecto.MontoAnticipo)).SemiBold().FontSize(8.2f);
                    });

                    col.Item().Row(r =>
                    {
                        r.RelativeItem().Text("Etapa operativa actual:").FontSize(8.2f).FontColor(ParametrosPdf.ColorTextoGris);
                        r.ConstantItem(140).AlignRight().Text(proyecto.EtapaFabricacion).FontSize(8.2f);
                    });

                    col.Item().PaddingTop(2).LineHorizontal(0.5f).LineColor(ParametrosPdf.ColorBordeTabla);

                    col.Item().PaddingTop(2).Row(r =>
                    {
                        r.RelativeItem().Text(d.EsAnticipo ? "Saldo base pendiente por facturar (sin IVA):" : "Estatus de facturación del proyecto:")
                            .Bold().FontSize(8.3f);
                        r.ConstantItem(130).AlignRight().Text(
                            d.EsAnticipo ? FormatearMoneda(d.SaldoBasePendiente) : "100% Facturado ($0.00 pendiente)")
                            .Bold().FontSize(8.3f).FontColor(d.EsAnticipo ? "#B45309" : "#15803D");
                    });
                });

                fila.ConstantItem(12);

                fila.RelativeItem(1.05f).Border(1).BorderColor(ParametrosPdf.ColorPrimario).Column(col =>
                {
                    col.Item().Background(ParametrosPdf.ColorFondoSuave).PaddingHorizontal(10).PaddingVertical(6).Row(r =>
                    {
                        r.RelativeItem().Text("Subtotal:").FontSize(9f).SemiBold();
                        r.RelativeItem().AlignRight().Text(FormatearMoneda(d.Subtotal)).FontSize(9.2f).SemiBold();
                    });

                    col.Item().PaddingHorizontal(10).PaddingVertical(6).Row(r =>
                    {
                        r.RelativeItem().Text("IVA Trasladado (16%):").FontSize(9f).SemiBold();
                        r.RelativeItem().AlignRight().Text(FormatearMoneda(d.Iva)).FontSize(9.2f).SemiBold();
                    });

                    col.Item().Background(ParametrosPdf.ColorPrimario).PaddingHorizontal(10).PaddingVertical(8).Row(r =>
                    {
                        r.RelativeItem().Text("TOTAL MXN:").FontSize(10.5f).Bold().FontColor(Colors.White);
                        r.RelativeItem().AlignRight().Text(FormatearMoneda(d.Total)).FontSize(11f).Bold().FontColor(Colors.White);
                    });
                });
            });
        }

        private static void ComponerCadenaControl(ColumnDescriptor cuerpo, DatosFacturaCalculados d)
        {
            cuerpo.Item().PaddingTop(6).Background(ParametrosPdf.ColorFondoNota).Border(0.5f).BorderColor(ParametrosPdf.ColorBordeTabla).Padding(6).Column(sello =>
            {
                sello.Item().Text("CADENA INFORMATIVA DE CONTROL ADMINISTRATIVO • LUXMAN ERP")
                    .FontSize(7f).Bold().FontColor(ParametrosPdf.ColorTextoGris);
                sello.Item().PaddingTop(1).Text(
                    $"||1.0|{d.FolioFactura}|{d.FechaEmision:yyyy-MM-ddTHH:mm:ss}|{d.RfcReceptor}|{d.UsoCfdi.Split(' ')[0]}|{d.MetodoCodigo}|{d.Subtotal.ToString("0.00", CultureInfo.InvariantCulture)}|{d.Iva.ToString("0.00", CultureInfo.InvariantCulture)}|{d.Total.ToString("0.00", CultureInfo.InvariantCulture)}|MXN|{d.FolioProyecto}||")
                    .FontSize(7f).FontColor("#64748B");
            });
        }

        private static void ComponerPie(ColumnDescriptor pie, DateTime fechaEmision)
        {
            pie.Item().Row(fila =>
            {
                fila.RelativeItem().Text($"Emitido el {FormatearFechaLarga(fechaEmision)} • Comprobante fiscal comercial interno Luxman ERP")
                    .FontSize(7f).Italic().FontColor("#888888");
                fila.ConstantItem(80).AlignRight().Text("Página 1 de 1")
                    .FontSize(7.5f).FontColor(ParametrosPdf.ColorTextoGris);
            });

            if (File.Exists(RutaFooter))
                pie.Item().PaddingTop(3).Image(RutaFooter).FitWidth();
            else
                pie.Item().PaddingTop(3).AlignCenter()
                    .Text(ParametrosPdf.DireccionPieRespaldo)
                    .FontSize(8f).FontColor(ParametrosPdf.ColorSecundario);
        }

        private static IContainer CeldaEncabezado(IContainer c) =>
            c.Background(ParametrosPdf.ColorPrimario).PaddingVertical(5).PaddingHorizontal(5)
             .DefaultTextStyle(x => x.FontColor(Colors.White).Bold().FontSize(7.8f));

        private static IContainer CeldaDetalle(IContainer c) =>
            c.BorderBottom(0.75f).BorderColor(ParametrosPdf.ColorBordeTabla).PaddingVertical(8).PaddingHorizontal(5);

        private static string FormatearMoneda(decimal valor) =>
            "$" + valor.ToString("#,##0.00", CultureInfo.InvariantCulture);

        private static string FormatearDecimal(decimal valor, int decimales) =>
            valor.ToString("N" + decimales, CultureInfo.InvariantCulture);

        private static string FormatearFechaCorta(DateTime f) =>
            $"{f.Day:D2}/{f.Month:D2}/{f.Year}";

        private static string FormatearFechaLarga(DateTime f) =>
            $"{f.Day:D2} de {ParametrosPdf.Meses[f.Month - 1]} de {f.Year}";
    }
}
