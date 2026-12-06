using System;
using System.IO;
using System.Linq;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Motor híbrido de cotizaciones con membrete corporativo.
    /// Maqueta la hoja base en QuestPDF y resuelve rutas de assets y zona horaria de México.
    /// </summary>
    public partial class MemebretePdfService
    {
        private static readonly string RutaHeader = ResolverRutaMembrete(ParametrosPdf.ArchivoHeaderMembrete);
        private static readonly string RutaFooter = ResolverRutaMembrete(ParametrosPdf.ArchivoFooterMembrete);

        public const string TextoFirma = ParametrosPdf.TextoFirmaMemebrete;

        public static string ResolverRutaMembrete(string nombreArchivo)
        {
            string[] candidatas =
            {
                Path.Combine(AppContext.BaseDirectory, "assets", "membretes", nombreArchivo),
                Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "..", "assets", "membretes", nombreArchivo)),
                Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "assets", "membretes", nombreArchivo))
            };

            return candidatas.FirstOrDefault(File.Exists) ?? candidatas[0];
        }

        public static DateTime AhoraMexico()
        {
            foreach (string zona in ParametrosPdf.ZonasHorariasMexico)
            {
                try { return TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, TimeZoneInfo.FindSystemTimeZoneById(zona)); }
                catch { }
            }
            return DateTime.UtcNow.AddHours(-6);
        }

        public static string FormatearFecha(DateTime fecha) =>
            $"{fecha.Day} de {ParametrosPdf.Meses[fecha.Month - 1]} de {fecha.Year}";

        public byte[] Generar(TextoCotizacionParser.Resultado contenido, DateTime fecha, int numeroFolio = 1)
        {
            byte[] pdfBase = ArmarBaseConQuestPdf(contenido, FormatearFecha(fecha), numeroFolio);
            return PonerCamposEditables(pdfBase);
        }

        private static byte[] ArmarBaseConQuestPdf(TextoCotizacionParser.Resultado datos, string fechaTexto, int numeroFolio)
        {
            return Document.Create(documento =>
            {
                documento.Page(pagina =>
                {
                    pagina.Size(PageSizes.Letter);
                    pagina.MarginHorizontal(40);
                    pagina.MarginVertical(25);
                    pagina.DefaultTextStyle(estilo => estilo.FontSize(10).FontColor("#111111"));

                    pagina.Header().PaddingBottom(10).Element(contenedor =>
                    {
                        if (File.Exists(RutaHeader))
                            contenedor.Image(RutaHeader).FitWidth();
                        else
                            DibujarBannerRespaldo(contenedor, ParametrosPdf.TituloMarcaRespaldo,
                                "Reactores, tanques, condensadores, marmitas, mezcladoras de polvo, máquinas de precisión");
                    });

                    pagina.Content().Column(columna =>
                    {
                        columna.Spacing(3);
                        columna.Item().Row(fila =>
                        {
                            fila.ConstantItem(52).Text("Para:").Bold().FontSize(10.5f);
                            fila.RelativeItem().Text(datos.NombreCliente).Bold().FontSize(10.5f).FontColor(ParametrosPdf.ColorCampoEditable);
                        });

                        foreach (string linea in datos.Encabezado)
                        {
                            string valorAtencion = TextoCotizacionParser.ExtraerValorAtencion(linea);
                            if (!string.IsNullOrWhiteSpace(valorAtencion))
                            {
                                columna.Item().Row(fila =>
                                {
                                    fila.ConstantItem(52).Text("Atención:").Bold().FontSize(10);
                                    fila.RelativeItem().Text(valorAtencion).FontSize(10).FontColor(ParametrosPdf.ColorCampoEditable);
                                });
                            }
                            else
                            {
                                columna.Item().Text(linea).FontSize(10).FontColor(ParametrosPdf.ColorCampoEditable);
                            }
                        }

                        columna.Item().Row(fila =>
                        {
                            fila.ConstantItem(52).Text("Folio:").FontSize(10);
                            fila.RelativeItem().Text($"MEM-{Math.Max(1, numeroFolio):D5}").Bold().FontSize(10).FontColor(ParametrosPdf.ColorCampoEditable);
                        });

                        columna.Item().Row(fila =>
                        {
                            fila.ConstantItem(52).Text("Fecha:").FontSize(10);
                            fila.RelativeItem().Text(fechaTexto).FontSize(10).FontColor(ParametrosPdf.ColorCampoEditable);
                        });

                        columna.Item().Height(10);

                        foreach (string lineaCruda in datos.Cuerpo)
                        {
                            string linea = lineaCruda.Trim();
                            if (linea.Length == 0)
                            {
                                columna.Item().Height(6);
                                continue;
                            }

                            var coincidenciaVineta = ParametrosPdf.ExpresionVineta.Match(linea);
                            if (coincidenciaVineta.Success)
                            {
                                string textoVineta = coincidenciaVineta.Groups[1].Value;
                                columna.Item().PaddingLeft(10).Row(fila =>
                                {
                                    fila.ConstantItem(12).Text("•").FontSize(10);
                                    fila.RelativeItem().Text(textoVineta).FontSize(10).FontColor(ParametrosPdf.ColorCampoEditable);
                                });
                            }
                            else if (ParametrosPdf.ExpresionTitulo.IsMatch(linea) || (linea.EndsWith(":") && linea.Length < 60))
                            {
                                columna.Item().PaddingTop(6).Text(linea).Bold().FontSize(12).FontColor(ParametrosPdf.ColorCampoEditable);
                            }
                            else
                            {
                                columna.Item().Text(linea).FontSize(10).FontColor(ParametrosPdf.ColorCampoEditable);
                            }
                        }

                        columna.Item().PaddingTop(28).ShowEntire()
                            .Text(TextoFirma).Bold().FontSize(11).FontColor(ParametrosPdf.ColorCampoEditable);
                    });

                    pagina.Footer().PaddingTop(8).Element(contenedor =>
                    {
                        if (File.Exists(RutaFooter))
                            contenedor.Image(RutaFooter).FitWidth();
                        else
                            DibujarBannerRespaldo(contenedor, "www.equiposinoxidablesluxman.com",
                                "Av. Guadiana 203, Ecatepec Edo. México");
                    });
                });
            }).GeneratePdf();
        }

        private static void DibujarBannerRespaldo(IContainer contenedor, string titulo, string subtitulo)
        {
            contenedor.Background("#EAF4FA").Border(1).BorderColor(ParametrosPdf.ColorSecundario).Padding(8).Column(col =>
            {
                col.Item().AlignCenter().Text(titulo).Bold().FontSize(16).FontColor(ParametrosPdf.ColorPrimario);
                col.Item().AlignCenter().Text(subtitulo).FontSize(7.5f).FontColor("#333333");
            });
        }
    }
}
