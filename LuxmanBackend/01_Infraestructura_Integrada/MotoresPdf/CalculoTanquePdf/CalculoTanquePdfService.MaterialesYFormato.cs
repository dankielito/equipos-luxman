using System;
using System.Globalization;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using LuxmanErp.Infraestructura.Parametros;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Sección 3 de materiales seleccionados, recuadro de costo total, notas, firma y celdas QuestPDF.
    /// </summary>
    public partial class CalculoTanquePdfService
    {
        private static void ComponerDesgloseMaterialesYFirma(
            ColumnDescriptor cuerpo,
            CalculoTanque calculo,
            string medidaHojaTexto)
        {
            cuerpo.Item().Column(bloqueMat =>
            {
                bloqueMat.Item().Text("3. DESGLOSE DE MATERIALES DE FABRICACIÓN SELECCIONADOS")
                    .FontSize(9f).Bold().FontColor(ParametrosPdf.ColorPrimario);
                bloqueMat.Item().PaddingTop(1).LineHorizontal(0.5f).LineColor(ParametrosPdf.ColorSecundario);
                bloqueMat.Item().PaddingTop(3).Table(tabla =>
                {
                    tabla.ColumnsDefinition(col =>
                    {
                        col.ConstantColumn(24);
                        col.RelativeColumn(4.5f);
                        col.RelativeColumn(1.2f);
                        col.RelativeColumn(1.8f);
                        col.RelativeColumn(1.8f);
                    });

                    tabla.Header(cabecera =>
                    {
                        cabecera.Cell().Element(CeldaEncabezado).Text("#");
                        cabecera.Cell().Element(CeldaEncabezado).Text("CONCEPTO / MATERIAL");
                        cabecera.Cell().Element(CeldaEncabezado).AlignCenter().Text("CANT.");
                        cabecera.Cell().Element(CeldaEncabezado).AlignRight().Text("P. UNITARIO");
                        cabecera.Cell().Element(CeldaEncabezado).AlignRight().Text("SUBTOTAL");
                    });

                    if (calculo.MaterialesJson != null && calculo.MaterialesJson.Count > 0)
                    {
                        int idx = 1;
                        foreach (var mat in calculo.MaterialesJson)
                        {
                            tabla.Cell().Element(CeldaMaterial).Text((idx++).ToString());
                            tabla.Cell().Element(CeldaMaterial).Text(mat.Concepto).SemiBold();
                            tabla.Cell().Element(CeldaMaterial).AlignCenter()
                                .Text($"{FormatearNumero(mat.Cantidad)} {mat.Unidad}");
                            tabla.Cell().Element(CeldaMaterial).AlignRight()
                                .Text(mat.PrecioUnitario > 0 ? FormatearMoneda(mat.PrecioUnitario) : "—");
                            tabla.Cell().Element(CeldaMaterial).AlignRight()
                                .Text(mat.Subtotal > 0 ? FormatearMoneda(mat.Subtotal) : "—").Bold();
                        }
                    }
                    else
                    {
                        tabla.Cell().Element(CeldaMaterial).Text("1");
                        tabla.Cell().Element(CeldaMaterial).Text($"Lámina de acero inoxidable ({medidaHojaTexto})");
                        tabla.Cell().Element(CeldaMaterial).AlignCenter().Text($"{calculo.CantidadHojas} hojas");
                        tabla.Cell().Element(CeldaMaterial).AlignRight()
                            .Text(calculo.PrecioHoja > 0 ? FormatearMoneda(calculo.PrecioHoja) : "—");
                        tabla.Cell().Element(CeldaMaterial).AlignRight()
                            .Text(calculo.CostoTotalLamina > 0 ? FormatearMoneda(calculo.CostoTotalLamina) : "—").Bold();
                    }
                });

                bloqueMat.Item().PaddingTop(4).AlignRight().Width(260).Background(ParametrosPdf.ColorPrimario).Padding(5).Row(f =>
                {
                    f.RelativeItem().Text("COSTO TOTAL MATERIALES:").Bold().FontSize(8.5f).FontColor(Colors.White);
                    f.RelativeItem().AlignRight()
                        .Text($"{FormatearMoneda(calculo.CostoTotalMateriales)} MXN")
                        .Bold().FontSize(9.5f).FontColor(Colors.White);
                });
            });

            if (!string.IsNullOrWhiteSpace(calculo.Notas))
            {
                cuerpo.Item().Background(ParametrosPdf.ColorFondoNota).Border(0.5f).BorderColor(ParametrosPdf.ColorBordeTabla).Padding(6).Column(col =>
                {
                    col.Item().Text("NOTAS TÉCNICAS:").Bold().FontSize(7.5f).FontColor(ParametrosPdf.ColorPrimario);
                    col.Item().PaddingTop(1).Text(calculo.Notas).FontSize(8f).FontColor("#334155");
                });
            }

            cuerpo.Item().PaddingTop(6).ShowEntire().AlignCenter().Width(210).Column(firma =>
            {
                firma.Item().LineHorizontal(0.8f).LineColor("#888888");
                firma.Item().PaddingTop(2f).AlignCenter().Text(ParametrosPdf.NombreDirectorIngenieria).Bold().FontSize(8.5f);
                firma.Item().AlignCenter().Text("Dirección de Ingeniería • Equipos Inoxidables Luxman").FontSize(7.5f).FontColor(ParametrosPdf.ColorTextoGris);
            });
        }

        private static IContainer CeldaEncabezado(IContainer celda) =>
            celda.Background(ParametrosPdf.ColorPrimario).PaddingVertical(3f).PaddingHorizontal(4)
                .DefaultTextStyle(e => e.FontSize(7.5f).Bold().FontColor(Colors.White));

        private static IContainer CeldaMaterial(IContainer celda) =>
            celda.BorderBottom(0.5f).BorderColor(ParametrosPdf.ColorBordeCelda).PaddingVertical(3f).PaddingHorizontal(4)
                .DefaultTextStyle(e => e.FontSize(7.8f));

        private static void FilaFormula(TableDescriptor tabla, string magnitud, string formula, string sustitucion, string resultado)
        {
            tabla.Cell().BorderBottom(0.5f).BorderColor(ParametrosPdf.ColorBordeCelda).Padding(3f).Text(magnitud).Bold().FontSize(7.8f);
            tabla.Cell().BorderBottom(0.5f).BorderColor(ParametrosPdf.ColorBordeCelda).Padding(3f).Text(formula).FontSize(7.5f).FontColor(ParametrosPdf.ColorPrimario);
            tabla.Cell().BorderBottom(0.5f).BorderColor(ParametrosPdf.ColorBordeCelda).Padding(3f).Text(sustitucion).FontSize(7.5f).FontColor(ParametrosPdf.ColorTextoGris);
            tabla.Cell().BorderBottom(0.5f).BorderColor(ParametrosPdf.ColorBordeCelda).Padding(3f).AlignRight().Text(resultado).Bold().FontSize(7.8f);
        }

        private static void FilaDoble(
            TableDescriptor tabla,
            string etiquetaIzq,
            string valorIzq,
            string etiquetaDer,
            string valorDer)
        {
            tabla.Cell().Background(ParametrosPdf.ColorFondoSuave).BorderBottom(0.5f).BorderColor(Colors.White)
                .Padding(3f).Text(etiquetaIzq).Bold().FontSize(7.8f);
            tabla.Cell().BorderBottom(0.5f).BorderColor(ParametrosPdf.ColorBordeCelda)
                .Padding(3f).Text(valorIzq).FontSize(7.8f);
            tabla.Cell().Background(ParametrosPdf.ColorFondoSuave).BorderBottom(0.5f).BorderColor(Colors.White)
                .Padding(3f).Text(etiquetaDer).Bold().FontSize(7.8f);
            tabla.Cell().BorderBottom(0.5f).BorderColor(ParametrosPdf.ColorBordeCelda)
                .Padding(3f).Text(valorDer).FontSize(7.8f);
        }

        private static string FormatearMoneda(decimal cantidad) =>
            "$" + cantidad.ToString("N2", CultureInfo.InvariantCulture);

        private static string FormatearNumero(decimal cantidad) =>
            cantidad.ToString("#,##0.##", CultureInfo.InvariantCulture);

        private static string FormatearDecimal(decimal cantidad, int decimales) =>
            cantidad.ToString("0." + new string('#', decimales), CultureInfo.InvariantCulture);

        private static string FormatearFecha(DateTime fecha) =>
            $"{fecha.Day:D2}/{ParametrosPdf.Meses[fecha.Month - 1].Substring(0, 3)}/{fecha.Year}";
    }
}
