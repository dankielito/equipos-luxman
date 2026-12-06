using System;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using LuxmanErp.Infraestructura.Parametros;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Tabla de datos de entrega, firmas de conformidad (ingeniería y receptor)
    /// y decodificación segura de la firma PNG en Base64.
    /// </summary>
    public partial class ActaEntregaPdfService
    {
        private static void ComponerCuerpoYFirmas(
            ColumnDescriptor cuerpo,
            ActaEntrega acta,
            DateTime fecha,
            byte[]? bytesFirma)
        {
            cuerpo.Spacing(10);

            cuerpo.Item().Text(
                "Por medio de la presente se hace constar la entrega física y recepción de conformidad " +
                "del equipo de proceso en acero inoxidable descrito a continuación:")
                .FontSize(9.5f).FontColor(ParametrosPdf.ColorTextoGris);

            cuerpo.Item().Table(tabla =>
            {
                tabla.ColumnsDefinition(col =>
                {
                    col.RelativeColumn(1.8f);
                    col.RelativeColumn(3.2f);
                });

                FilaDato(tabla, "Folio de Proyecto", acta.FolioProyecto ?? "—");
                FilaDato(tabla, "Equipo / Proyecto Entregado", acta.NombreProyecto ?? "Equipo en acero inoxidable");
                FilaDato(tabla, "Cliente / Empresa", acta.NombreCliente ?? "—");
                FilaDato(tabla, "Recibido por", acta.NombreReceptor);
                FilaDato(tabla, "Puesto / Cargo", string.IsNullOrWhiteSpace(acta.PuestoReceptor) ? "No especificado" : acta.PuestoReceptor);
                FilaDato(tabla, "Fecha y Hora de Recepción", $"{FormatearFecha(fecha)} {fecha:HH:mm} hrs");
                FilaDato(tabla, "Observaciones", string.IsNullOrWhiteSpace(acta.Observaciones)
                    ? "Equipo entregado en óptimas condiciones sanitarias y estructurales."
                    : acta.Observaciones);
            });

            cuerpo.Item().PaddingTop(14).Row(firmas =>
            {
                firmas.RelativeItem().AlignCenter().Column(col =>
                {
                    col.Item().Height(85).AlignBottom().AlignCenter()
                        .PaddingBottom(6).Text(ParametrosPdf.NombreDirectorIngenieria).SemiBold().FontSize(9.5f);
                    col.Item().Width(210).LineHorizontal(0.8f).LineColor("#64748B");
                    col.Item().PaddingTop(3).AlignCenter().Text("ENTREGA POR LUXMAN").Bold().FontSize(8.5f);
                    col.Item().AlignCenter().Text("Dirección de Ingeniería").FontSize(8f).FontColor(ParametrosPdf.ColorTextoGris);
                });

                firmas.RelativeItem().AlignCenter().Column(col =>
                {
                    col.Item().Height(85).AlignMiddle().AlignCenter().Element(cajaFirma =>
                    {
                        if (bytesFirma != null && bytesFirma.Length > 0)
                        {
                            cajaFirma.MaxHeight(78).MaxWidth(210).Image(bytesFirma).FitArea();
                        }
                        else
                        {
                            cajaFirma.AlignMiddle().AlignCenter()
                                .Border(0.6f).BorderColor(ParametrosPdf.ColorBordeTabla).Background(ParametrosPdf.ColorFondoNota)
                                .PaddingHorizontal(14).PaddingVertical(5)
                                .Text("Sin firma digital").FontSize(8.5f).FontColor("#64748B");
                        }
                    });
                    col.Item().Width(210).LineHorizontal(0.8f).LineColor("#64748B");
                    col.Item().PaddingTop(3).AlignCenter().Text("RECIBE DE CONFORMIDAD").Bold().FontSize(8.5f);
                    col.Item().AlignCenter().Text(acta.NombreReceptor).FontSize(8.5f).FontColor(ParametrosPdf.ColorTextoGris);
                });
            });
        }

        private static void FilaDato(TableDescriptor tabla, string etiqueta, string valor)
        {
            tabla.Cell().Background(ParametrosPdf.ColorFondoSuave).BorderBottom(0.5f).BorderColor(Colors.White)
                .Padding(6f).Text(etiqueta).Bold().FontSize(8.8f);
            tabla.Cell().BorderBottom(0.5f).BorderColor(ParametrosPdf.ColorBordeCelda)
                .Padding(6f).Text(valor).FontSize(9f);
        }

        public static bool EsFirmaDigitalReal(string? dataUrl)
        {
            if (string.IsNullOrWhiteSpace(dataUrl)) return false;
            string limpia = dataUrl.Trim();
            if (!limpia.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase)) return false;
            if (limpia.StartsWith("data:image/svg", StringComparison.OrdinalIgnoreCase)) return false;
            if (limpia.StartsWith(HistoricoComercialSeeder.PrefijoGarabatoHistorico, StringComparison.Ordinal))
                return false;
            return true;
        }

        private static byte[]? ExtraerBytesPng(string? dataUrl)
        {
            if (string.IsNullOrWhiteSpace(dataUrl)) return null;
            try
            {
                int coma = dataUrl.IndexOf(',');
                string base64Puro = coma >= 0 ? dataUrl.Substring(coma + 1) : dataUrl;
                return Convert.FromBase64String(base64Puro.Trim());
            }
            catch
            {
                return null;
            }
        }

        private static string FormatearFecha(DateTime fecha) =>
            $"{fecha.Day:D2} de {ParametrosPdf.Meses[fecha.Month - 1]} de {fecha.Year}";
    }
}
