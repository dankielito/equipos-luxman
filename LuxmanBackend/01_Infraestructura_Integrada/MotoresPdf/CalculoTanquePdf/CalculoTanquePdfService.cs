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
    /// Motor QuestPDF para generar la ficha técnica interna de ingeniería con dimensiones,
    /// memoria matemática de fórmulas (incluyendo fondo) y desglose de materiales.
    /// </summary>
    public partial class CalculoTanquePdfService
    {
        private static readonly string RutaHeader =
            MemebretePdfService.ResolverRutaMembrete(ParametrosPdf.ArchivoHeaderMembrete);
        private static readonly string RutaFooter =
            MemebretePdfService.ResolverRutaMembrete(ParametrosPdf.ArchivoFooterMembrete);

        public byte[] GenerarPdfMedidas(CalculoTanque calculo)
        {
            int numFolio = calculo.NumeroFolio > 0 ? calculo.NumeroFolio : calculo.IdCalculo;
            string folio = "CALC-" + numFolio.ToString("D5");
            DateTime fecha = calculo.FechaCreacion == default ? DateTime.Now : calculo.FechaCreacion;

            string clienteTexto = !string.IsNullOrWhiteSpace(calculo.NombreCliente)
                ? calculo.NombreCliente
                : (!string.IsNullOrWhiteSpace(calculo.NombreReferencia)
                    ? calculo.NombreReferencia
                    : "Cálculo interno de ingeniería (sin cliente asignado)");

            string modoTexto = calculo.ModoCalculo == "por_capacidad"
                ? $"Por capacidad deseada ({FormatearNumero(calculo.LitrosDeseados)} L)"
                : "Por medidas directas (r y L)";

            decimal areaHoja = Math.Round((decimal)CalculoTanqueService.ObtenerAreaHoja(calculo.MedidaHoja), 4);
            string medidaHojaTexto = calculo.MedidaHoja.Replace("x", " × ") + " m";

            var documento = Document.Create(contenedor =>
            {
                contenedor.Page(pagina =>
                {
                    pagina.Size(PageSizes.Letter);
                    pagina.MarginHorizontal(30);
                    pagina.MarginVertical(16);
                    pagina.DefaultTextStyle(estilo => estilo.FontSize(8.5f).FontColor(ParametrosPdf.ColorTextoBase));

                    pagina.Header().Column(encabezado => ComponerEncabezado(encabezado, folio, fecha));

                    pagina.Content().PaddingVertical(5).Column(cuerpo =>
                    {
                        cuerpo.Spacing(7);
                        ComponerClienteYGeometria(cuerpo, calculo, clienteTexto, modoTexto, medidaHojaTexto);
                        ComponerTablaFormulas(cuerpo, calculo, areaHoja);
                        ComponerDesgloseMaterialesYFirma(cuerpo, calculo, medidaHojaTexto);
                    });

                    pagina.Footer().Column(ComponerPie);
                });
            });

            return documento.GeneratePdf();
        }

        private static void ComponerEncabezado(ColumnDescriptor encabezado, string folio, DateTime fecha)
        {
            if (File.Exists(RutaHeader))
                encabezado.Item().Image(RutaHeader).FitWidth();
            else
                encabezado.Item().Text(ParametrosPdf.TituloMarcaRespaldo).FontSize(20).Bold().FontColor(ParametrosPdf.ColorPrimario);

            encabezado.Item().PaddingTop(5).Row(fila =>
            {
                fila.RelativeItem().Column(col =>
                {
                    col.Item().Text("FICHA TÉCNICA DE MEDIDAS, DESARROLLO Y MATERIALES")
                        .FontSize(13.5f).Bold().FontColor(ParametrosPdf.ColorPrimario);
                    col.Item().Text("Documento interno de ingeniería • Equipos Inoxidables Luxman")
                        .FontSize(8.5f).FontColor(ParametrosPdf.ColorTextoGris);
                });

                fila.ConstantItem(160).Border(1).BorderColor(ParametrosPdf.ColorPrimario).Column(col =>
                {
                    col.Item().Background(ParametrosPdf.ColorPrimario).PaddingVertical(2f).AlignCenter()
                        .Text("REGISTRO TÉCNICO").FontSize(7.5f).Bold().FontColor(Colors.White);
                    col.Item().PaddingTop(2).AlignCenter()
                        .Text(folio).FontSize(11.5f).Bold().FontColor(ParametrosPdf.ColorPrimario);
                    col.Item().PaddingHorizontal(8).PaddingVertical(2f).Row(f =>
                    {
                        f.RelativeItem().Text("Fecha:").FontSize(7.5f).FontColor(ParametrosPdf.ColorTextoGris);
                        f.RelativeItem().AlignRight().Text(FormatearFecha(fecha)).FontSize(7.5f);
                    });
                });
            });

            encabezado.Item().PaddingTop(4).LineHorizontal(1.2f).LineColor(ParametrosPdf.ColorPrimario);
        }

        private static void ComponerPie(ColumnDescriptor pie)
        {
            pie.Item().Row(fila =>
            {
                fila.RelativeItem().Text("Ficha técnica interna generada por Luxman ERP (costeo directo de insumos, sin precios comerciales ni IVA)")
                    .FontSize(6.8f).Italic().FontColor("#999999");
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
                    .FontSize(8f).FontColor(ParametrosPdf.ColorSecundario);
        }
    }
}
