using QuestPDF.Fluent;
using QuestPDF.Helpers;
using LuxmanErp.Infraestructura.Parametros;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Banda de cliente/atención, tabla de partidas (tanque y agitación dinámica) y recuadro de totales.
    /// </summary>
    public partial class PdfService
    {
        private static void ComponerClienteYPartidas(
            ColumnDescriptor cuerpo,
            Cotizacion cotizacion,
            string nombreCliente,
            string descripcionAcero,
            string tipoFondo,
            bool tieneGeometria,
            decimal precioPorLitro,
            decimal costoAgitacion)
        {
            cuerpo.Item().Background(ParametrosPdf.ColorFondoSuave).Padding(6).Row(fila =>
            {
                fila.RelativeItem().Column(col =>
                {
                    col.Item().Text("CLIENTE").FontSize(7.5f).Bold().FontColor(ParametrosPdf.ColorSecundario);
                    col.Item().Text(nombreCliente).FontSize(10.5f).Bold();
                });
                fila.RelativeItem().AlignRight().Column(col =>
                {
                    col.Item().AlignRight().Text("ATENCIÓN").FontSize(7.5f).Bold().FontColor(ParametrosPdf.ColorSecundario);
                    col.Item().AlignRight().Text("Departamento de Compras / Ingeniería").FontSize(9f);
                });
            });

            cuerpo.Item().Text(
                "Por medio de la presente, nos permitimos someter a su consideración la siguiente " +
                "pre-cotización para la fabricación del equipo descrito a continuación:")
                .FontSize(9f).FontColor(ParametrosPdf.ColorTextoGris);

            cuerpo.Item().Table(tabla =>
            {
                tabla.ColumnsDefinition(columnas =>
                {
                    columnas.ConstantColumn(26);
                    columnas.RelativeColumn(5);
                    columnas.ConstantColumn(42);
                    columnas.RelativeColumn(2);
                    columnas.RelativeColumn(2);
                });

                tabla.Header(cabecera =>
                {
                    cabecera.Cell().Element(CeldaEncabezado).Text("#");
                    cabecera.Cell().Element(CeldaEncabezado).Text("DESCRIPCIÓN");
                    cabecera.Cell().Element(CeldaEncabezado).AlignCenter().Text("CANT.");
                    cabecera.Cell().Element(CeldaEncabezado).AlignRight().Text("P. UNITARIO");
                    cabecera.Cell().Element(CeldaEncabezado).AlignRight().Text("IMPORTE");
                });

                tabla.Cell().Element(CeldaCuerpo).Text("1");
                tabla.Cell().Element(CeldaCuerpo).Column(col =>
                {
                    string resumenVolumen = tieneGeometria
                        ? $"Tanque cilíndrico de proceso de {FormatearNumero(cotizacion.LitrosTanque)} L ({FormatearDecimal(cotizacion.VolumenM3, 3)} m³)"
                        : $"Tanque de proceso de {FormatearNumero(cotizacion.LitrosTanque)} litros";

                    col.Item().Text(resumenVolumen).Bold();
                    col.Item().Text($"{descripcionAcero}  •  Fondo {tipoFondo}").FontSize(8f).FontColor(ParametrosPdf.ColorTextoGris);

                    if (tieneGeometria)
                    {
                        col.Item().Text(
                            $"Geometría: R = {FormatearDecimal(cotizacion.RadioM, 2)} m (Ø {FormatearDecimal(cotizacion.DiametroM, 2)} m) × L = {FormatearDecimal(cotizacion.LongitudM, 2)} m  •  Costo base: {FormatearMoneda(precioPorLitro)}/L")
                            .FontSize(8f).FontColor(ParametrosPdf.ColorTextoGris);
                    }
                    else
                    {
                        col.Item().Text($"Costo de material: {FormatearMoneda(precioPorLitro)} por litro")
                            .FontSize(8f).FontColor(ParametrosPdf.ColorTextoGris);
                    }
                });
                tabla.Cell().Element(CeldaCuerpo).AlignCenter().Text("1");
                tabla.Cell().Element(CeldaCuerpo).AlignRight().Text(FormatearMoneda(cotizacion.PrecioBase));
                tabla.Cell().Element(CeldaCuerpo).AlignRight().Text(FormatearMoneda(cotizacion.PrecioBase));

                if (cotizacion.TieneAgitacion)
                {
                    tabla.Cell().Element(CeldaCuerpo).Text("2");
                    tabla.Cell().Element(CeldaCuerpo).Column(col =>
                    {
                        col.Item().Text("Sistema de agitación dinámica").Bold();
                        col.Item().Text("Motorreductor trifásico, flecha de acero inoxidable e impulsor calibrado")
                            .FontSize(8f).FontColor(ParametrosPdf.ColorTextoGris);
                    });
                    tabla.Cell().Element(CeldaCuerpo).AlignCenter().Text("1");
                    tabla.Cell().Element(CeldaCuerpo).AlignRight().Text(FormatearMoneda(costoAgitacion));
                    tabla.Cell().Element(CeldaCuerpo).AlignRight().Text(FormatearMoneda(costoAgitacion));
                }
            });
        }

        private static void ComponerTotales(ColumnDescriptor cuerpo, decimal subtotal, decimal iva, decimal total)
        {
            cuerpo.Item().AlignRight().Width(220).Column(totales =>
            {
                totales.Item().Element(FilaTotal).Row(f =>
                {
                    f.RelativeItem().Text("Subtotal:").FontColor(ParametrosPdf.ColorTextoGris);
                    f.RelativeItem().AlignRight().Text(FormatearMoneda(subtotal));
                });
                totales.Item().Element(FilaTotal).Row(f =>
                {
                    f.RelativeItem().Text("IVA (16%):").FontColor(ParametrosPdf.ColorTextoGris);
                    f.RelativeItem().AlignRight().Text(FormatearMoneda(iva));
                });
                totales.Item().Background(ParametrosPdf.ColorPrimario).Padding(4.5f).Row(f =>
                {
                    f.RelativeItem().Text("TOTAL MXN:").Bold().FontColor(Colors.White);
                    f.RelativeItem().AlignRight().Text(FormatearMoneda(total)).Bold().FontSize(10.5f).FontColor(Colors.White);
                });
            });
        }
    }
}
