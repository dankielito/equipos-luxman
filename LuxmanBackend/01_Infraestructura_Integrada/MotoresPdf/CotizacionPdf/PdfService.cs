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
    /// Motor QuestPDF para generar la Pre-Cotización Técnica de una sola página carta
    /// con membrete corporativo, partidas, impuestos y especificaciones geométricas.
    /// </summary>
    public partial class PdfService
    {
        private static readonly string RutaHeader =
            MemebretePdfService.ResolverRutaMembrete(ParametrosPdf.ArchivoHeaderMembrete);
        private static readonly string RutaFooter =
            MemebretePdfService.ResolverRutaMembrete(ParametrosPdf.ArchivoFooterMembrete);

        public byte[] GenerarPdfCotizacion(Cotizacion cotizacion, string nombreCliente)
        {
            int numFolio = cotizacion.NumeroFolio > 0 ? cotizacion.NumeroFolio : cotizacion.IdCotizacion;
            string folio = "COT-" + numFolio.ToString("D5");
            DateTime fecha = cotizacion.FechaCreacion == default ? DateTime.Now : cotizacion.FechaCreacion;
            DateTime fechaVigencia = fecha.AddDays(ParametrosPdf.DiasVigenciaPreCotizacion);

            string descripcionAcero = cotizacion.TipoAcero == "316"
                ? "Acero inoxidable AISI 316 (grado químico / farmacéutico)"
                : "Acero inoxidable AISI 304 (grado alimenticio)";

            string tipoFondo = string.IsNullOrWhiteSpace(cotizacion.TipoFondo) ? "Plano" : cotizacion.TipoFondo;
            bool tieneGeometria = cotizacion.RadioM > 0 && cotizacion.LongitudM > 0;

            decimal precioPorLitro = cotizacion.LitrosTanque > 0
                ? Math.Round(cotizacion.PrecioBase / cotizacion.LitrosTanque, 2)
                : 0m;
            decimal costoAgitacion = cotizacion.PrecioFinal - cotizacion.PrecioBase;

            decimal subtotal = cotizacion.PrecioFinal;
            decimal iva = Math.Round(subtotal * ParametrosPdf.TasaIva, 2);
            decimal total = subtotal + iva;

            var documento = Document.Create(contenedor =>
            {
                contenedor.Page(pagina =>
                {
                    pagina.Size(PageSizes.Letter);
                    pagina.MarginHorizontal(32);
                    pagina.MarginVertical(16);
                    pagina.DefaultTextStyle(estilo => estilo.FontSize(9f).FontColor(ParametrosPdf.ColorTextoBase));

                    pagina.Header().Column(encabezado => ComponerEncabezado(encabezado, folio, fecha, fechaVigencia));

                    pagina.Content().PaddingVertical(6).Column(cuerpo =>
                    {
                        cuerpo.Spacing(7);
                        ComponerClienteYPartidas(
                            cuerpo, cotizacion, nombreCliente, descripcionAcero,
                            tipoFondo, tieneGeometria, precioPorLitro, costoAgitacion);
                        ComponerTotales(cuerpo, subtotal, iva, total);
                        ComponerFichaEspecificacionesYFirma(cuerpo, cotizacion, tipoFondo, tieneGeometria);
                    });

                    pagina.Footer().Column(ComponerPie);
                });
            });

            return documento.GeneratePdf();
        }

        private static void ComponerEncabezado(
            ColumnDescriptor encabezado,
            string folio,
            DateTime fecha,
            DateTime fechaVigencia)
        {
            if (File.Exists(RutaHeader))
                encabezado.Item().Image(RutaHeader).FitWidth();
            else
                encabezado.Item().Text(ParametrosPdf.TituloMarcaRespaldo).FontSize(20).Bold().FontColor(ParametrosPdf.ColorPrimario);

            encabezado.Item().PaddingTop(6).Row(fila =>
            {
                fila.RelativeItem().Column(col =>
                {
                    col.Item().Text("PRE-COTIZACIÓN TÉCNICA").FontSize(18).Bold().FontColor(ParametrosPdf.ColorPrimario);
                    col.Item().Text("Equipo de proceso en acero inoxidable").FontSize(9f).FontColor(ParametrosPdf.ColorTextoGris);
                });

                fila.ConstantItem(180).Border(1).BorderColor(ParametrosPdf.ColorPrimario).Column(col =>
                {
                    col.Item().Background(ParametrosPdf.ColorPrimario).PaddingVertical(2.5f).AlignCenter()
                        .Text("FOLIO").FontSize(8f).Bold().FontColor(Colors.White);
                    col.Item().PaddingTop(2).AlignCenter()
                        .Text(folio).FontSize(12.5f).Bold().FontColor(ParametrosPdf.ColorPrimario);
                    col.Item().PaddingHorizontal(8).PaddingVertical(2.5f).Column(datos =>
                    {
                        datos.Item().Row(f =>
                        {
                            f.RelativeItem().Text("Fecha:").FontSize(8f).FontColor(ParametrosPdf.ColorTextoGris);
                            f.RelativeItem().AlignRight().Text(FormatearFecha(fecha)).FontSize(8f);
                        });
                        datos.Item().Row(f =>
                        {
                            f.RelativeItem().Text("Vigencia:").FontSize(8f).FontColor(ParametrosPdf.ColorTextoGris);
                            f.RelativeItem().AlignRight().Text(FormatearFecha(fechaVigencia)).FontSize(8f);
                        });
                    });
                });
            });

            encabezado.Item().PaddingTop(5).LineHorizontal(1.2f).LineColor(ParametrosPdf.ColorPrimario);
        }

        private static void ComponerPie(ColumnDescriptor pie)
        {
            pie.Item().Row(fila =>
            {
                fila.RelativeItem().Text("Documento generado automáticamente por el sistema Luxman ERP")
                    .FontSize(7).Italic().FontColor("#999999");
                fila.RelativeItem().AlignRight().Text(texto =>
                {
                    texto.DefaultTextStyle(e => e.FontSize(7.5f).FontColor(ParametrosPdf.ColorTextoGris));
                    texto.Span("Página ");
                    texto.CurrentPageNumber();
                    texto.Span(" de ");
                    texto.TotalPages();
                });
            });

            if (File.Exists(RutaFooter))
                pie.Item().PaddingTop(3).Image(RutaFooter).FitWidth();
            else
                pie.Item().PaddingTop(3).AlignCenter()
                    .Text(ParametrosPdf.DireccionPieRespaldo)
                    .FontSize(8.5f).FontColor(ParametrosPdf.ColorSecundario);
        }
    }
}
