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
    /// Tabla de especificaciones técnicas/geométricas, bloque de firma y estilos auxiliares de PdfService.
    /// </summary>
    public partial class PdfService
    {
        private static void ComponerFichaEspecificacionesYFirma(
            ColumnDescriptor cuerpo,
            Cotizacion cotizacion,
            string tipoFondo,
            bool tieneGeometria)
        {
            cuerpo.Item().Column(bloqueSpec =>
            {
                bloqueSpec.Item().Text("ESPECIFICACIONES TÉCNICAS Y GEOMÉTRICAS")
                    .FontSize(9.5f).Bold().FontColor(ParametrosPdf.ColorPrimario);
                bloqueSpec.Item().PaddingTop(1).LineHorizontal(0.5f).LineColor(ParametrosPdf.ColorSecundario);
                bloqueSpec.Item().PaddingTop(3).Table(tablaSpec =>
                {
                    tablaSpec.ColumnsDefinition(col =>
                    {
                        col.RelativeColumn(1.8f);
                        col.RelativeColumn(2.2f);
                        col.RelativeColumn(1.8f);
                        col.RelativeColumn(2.2f);
                    });

                    FilaDobleEspecificacion(
                        tablaSpec,
                        "Radio / Diámetro",
                        tieneGeometria
                            ? $"R = {FormatearDecimal(cotizacion.RadioM, 3)} m  (Ø {FormatearDecimal(cotizacion.DiametroM, 3)} m)"
                            : "Según plano",
                        "Longitud / Altura",
                        tieneGeometria ? $"{FormatearDecimal(cotizacion.LongitudM, 3)} m" : "Según plano");

                    FilaDobleEspecificacion(
                        tablaSpec,
                        "Tipo de fondo",
                        tipoFondo,
                        "Volumen geométrico",
                        tieneGeometria
                            ? $"{FormatearDecimal(cotizacion.VolumenM3, 4)} m³ ({FormatearNumero(cotizacion.LitrosTanque)} L)"
                            : $"{FormatearNumero(cotizacion.LitrosTanque)} L");

                    FilaDobleEspecificacion(
                        tablaSpec,
                        "Desarrollo de lámina",
                        tieneGeometria ? $"{FormatearDecimal(cotizacion.PerimetroM, 4)} m (perímetro)" : "Por definir",
                        "Área de lámina (cuerpo)",
                        tieneGeometria ? $"{FormatearDecimal(cotizacion.AreaLaminaM2, 4)} m²" : "Por definir");

                    FilaDobleEspecificacion(
                        tablaSpec,
                        "Material y acabado",
                        $"AISI {cotizacion.TipoAcero} • Pulido sanitario",
                        "Sistema de agitación",
                        cotizacion.TieneAgitacion ? "Incluido (motorreductor + flecha)" : "No incluido (estático)");
                });
            });

            cuerpo.Item().PaddingTop(8).AlignCenter().Width(200).Column(firma =>
            {
                firma.Item().LineHorizontal(0.8f).LineColor("#888888");
                firma.Item().PaddingTop(2.5f).AlignCenter().Text(ParametrosPdf.NombreDirectorIngenieria).Bold().FontSize(8.5f);
                firma.Item().AlignCenter().Text("Dirección de Ingeniería • Luxman - Equimex").FontSize(8f).FontColor(ParametrosPdf.ColorTextoGris);
            });
        }

        private static IContainer CeldaEncabezado(IContainer celda) =>
            celda.Background(ParametrosPdf.ColorPrimario).PaddingVertical(3.5f).PaddingHorizontal(5)
                .DefaultTextStyle(e => e.FontSize(8f).Bold().FontColor(Colors.White));

        private static IContainer CeldaCuerpo(IContainer celda) =>
            celda.BorderBottom(0.5f).BorderColor(ParametrosPdf.ColorBordeCelda).PaddingVertical(4).PaddingHorizontal(5);

        private static IContainer FilaTotal(IContainer celda) =>
            celda.BorderBottom(0.5f).BorderColor(ParametrosPdf.ColorBordeCelda).PaddingVertical(2.5f).PaddingHorizontal(5);

        private static void FilaDobleEspecificacion(
            TableDescriptor tabla,
            string etiquetaIzq,
            string valorIzq,
            string etiquetaDer,
            string valorDer)
        {
            tabla.Cell().Background(ParametrosPdf.ColorFondoSuave).BorderBottom(0.5f).BorderColor(Colors.White)
                .Padding(3f).Text(etiquetaIzq).Bold().FontSize(8f);
            tabla.Cell().BorderBottom(0.5f).BorderColor(ParametrosPdf.ColorBordeCelda)
                .Padding(3f).Text(valorIzq).FontSize(8f);
            tabla.Cell().Background(ParametrosPdf.ColorFondoSuave).BorderBottom(0.5f).BorderColor(Colors.White)
                .Padding(3f).Text(etiquetaDer).Bold().FontSize(8f);
            tabla.Cell().BorderBottom(0.5f).BorderColor(ParametrosPdf.ColorBordeCelda)
                .Padding(3f).Text(valorDer).FontSize(8f);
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
