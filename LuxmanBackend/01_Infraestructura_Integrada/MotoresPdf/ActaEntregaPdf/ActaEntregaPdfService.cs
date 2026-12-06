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
    /// Motor QuestPDF para generar el comprobante oficial de Acta de Entrega-Recepción
    /// con membrete corporativo y firma digital del cliente incrustada.
    /// </summary>
    public partial class ActaEntregaPdfService
    {
        private static readonly string RutaHeader =
            MemebretePdfService.ResolverRutaMembrete(ParametrosPdf.ArchivoHeaderMembrete);
        private static readonly string RutaFooter =
            MemebretePdfService.ResolverRutaMembrete(ParametrosPdf.ArchivoFooterMembrete);

        public byte[] GenerarPdfActa(ActaEntrega acta)
        {
            DateTime fecha = acta.FechaEntrega == default ? DateTime.Now : acta.FechaEntrega;
            string folioActa = string.IsNullOrWhiteSpace(acta.CodigoFolio)
                ? ActaEntregaService.FormatearCodigoActa(acta.NumeroFolio, fecha)
                : acta.CodigoFolio;

            byte[]? bytesFirma = EsFirmaDigitalReal(acta.FirmaBase64)
                ? ExtraerBytesPng(acta.FirmaBase64)
                : null;

            return Document.Create(contenedor =>
            {
                contenedor.Page(pagina =>
                {
                    pagina.Size(PageSizes.Letter);
                    pagina.MarginHorizontal(34);
                    pagina.MarginVertical(20);
                    pagina.DefaultTextStyle(e => e.FontSize(9.5f).FontColor(ParametrosPdf.ColorTextoBase));

                    pagina.Header().Column(enc => ComponerEncabezado(enc, folioActa, fecha));

                    pagina.Content().PaddingVertical(10)
                        .Column(cuerpo => ComponerCuerpoYFirmas(cuerpo, acta, fecha, bytesFirma));

                    pagina.Footer().Column(ComponerPie);
                });
            }).GeneratePdf();
        }

        private static void ComponerEncabezado(ColumnDescriptor enc, string folioActa, DateTime fecha)
        {
            if (File.Exists(RutaHeader))
                enc.Item().Image(RutaHeader).FitWidth();
            else
                enc.Item().Text(ParametrosPdf.TituloMarcaRespaldo).FontSize(20).Bold().FontColor(ParametrosPdf.ColorPrimario);

            enc.Item().PaddingTop(8).Row(fila =>
            {
                fila.RelativeItem().Column(col =>
                {
                    col.Item().Text("ACTA DE ENTREGA - RECEPCIÓN DE EQUIPO")
                        .FontSize(15).Bold().FontColor(ParametrosPdf.ColorPrimario);
                    col.Item().Text("Departamento de Logística e Ingeniería • Equipos Inoxidables Luxman")
                        .FontSize(9f).FontColor(ParametrosPdf.ColorTextoGris);
                });

                fila.ConstantItem(170).Border(1).BorderColor(ParametrosPdf.ColorPrimario).Column(col =>
                {
                    col.Item().Background(ParametrosPdf.ColorPrimario).PaddingVertical(2.5f).AlignCenter()
                        .Text("FOLIO DE ACTA").FontSize(8f).Bold().FontColor(Colors.White);
                    col.Item().PaddingTop(2).AlignCenter()
                        .Text(folioActa).FontSize(12f).Bold().FontColor(ParametrosPdf.ColorPrimario);
                    col.Item().PaddingHorizontal(8).PaddingVertical(2.5f).Row(f =>
                    {
                        f.RelativeItem().Text("Fecha:").FontSize(8f).FontColor(ParametrosPdf.ColorTextoGris);
                        f.RelativeItem().AlignRight().Text(FormatearFecha(fecha)).FontSize(8f);
                    });
                });
            });

            enc.Item().PaddingTop(5).LineHorizontal(1.2f).LineColor(ParametrosPdf.ColorPrimario);
        }

        private static void ComponerPie(ColumnDescriptor pie)
        {
            pie.Item().Row(fila =>
            {
                fila.RelativeItem().Text("Comprobante logístico oficial generado por Luxman ERP")
                    .FontSize(7f).Italic().FontColor("#999999");
                fila.RelativeItem().AlignRight().Text("Página 1 de 1")
                    .FontSize(7.5f).FontColor(ParametrosPdf.ColorTextoGris);
            });

            if (File.Exists(RutaFooter))
                pie.Item().PaddingTop(3).Image(RutaFooter).FitWidth();
            else
                pie.Item().PaddingTop(3).AlignCenter()
                    .Text(ParametrosPdf.DireccionPieRespaldo)
                    .FontSize(8f).FontColor(ParametrosPdf.ColorSecundario);
        }
    }
}
