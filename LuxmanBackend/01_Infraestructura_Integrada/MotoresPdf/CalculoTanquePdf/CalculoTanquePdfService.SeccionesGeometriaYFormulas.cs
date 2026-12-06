using System;
using QuestPDF.Fluent;
using LuxmanErp.Infraestructura.Parametros;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Secciones 1 y 2 de la ficha técnica PDF: banda de cliente/modo, tabla geométrica
    /// y memoria de fórmulas matemáticas con sustitución paso a paso.
    /// </summary>
    public partial class CalculoTanquePdfService
    {
        private static void ComponerClienteYGeometria(
            ColumnDescriptor cuerpo,
            CalculoTanque calculo,
            string clienteTexto,
            string modoTexto,
            string medidaHojaTexto)
        {
            string rTxt = FormatearDecimal(calculo.RadioM, 4);
            string lTxt = FormatearDecimal(calculo.LongitudM, 4);
            string dTxt = FormatearDecimal(calculo.DiametroM, 4);
            string vCilTxt = FormatearDecimal(calculo.VolumenCilindroM3, 4);
            string vFonTxt = FormatearDecimal(calculo.VolumenFondoM3, 4);
            string vTotTxt = FormatearDecimal(calculo.VolumenTotalM3, 4);
            string litrosTxt = FormatearNumero(calculo.LitrosTanque);
            string pTxt = FormatearDecimal(calculo.PerimetroM, 4);
            string aTxt = FormatearDecimal(calculo.AreaLaminaM2, 4);

            cuerpo.Item().Background(ParametrosPdf.ColorFondoSuave).Padding(6).Row(fila =>
            {
                fila.RelativeItem(3).Column(col =>
                {
                    col.Item().Text("CLIENTE / REFERENCIA").FontSize(7f).Bold().FontColor(ParametrosPdf.ColorSecundario);
                    col.Item().Text(clienteTexto).FontSize(10f).Bold();
                });
                fila.RelativeItem(2).AlignRight().Column(col =>
                {
                    col.Item().AlignRight().Text("MODO DE DIMENSIONAMIENTO").FontSize(7f).Bold().FontColor(ParametrosPdf.ColorSecundario);
                    col.Item().AlignRight().Text(modoTexto).FontSize(8.5f).Bold();
                });
            });

            cuerpo.Item().Column(bloqueGeo =>
            {
                bloqueGeo.Item().Text("1. DIMENSIONES GEOMÉTRICAS Y VOLÚMENES DEL TANQUE")
                    .FontSize(9f).Bold().FontColor(ParametrosPdf.ColorPrimario);
                bloqueGeo.Item().PaddingTop(1).LineHorizontal(0.5f).LineColor(ParametrosPdf.ColorSecundario);
                bloqueGeo.Item().PaddingTop(3).Table(tabla =>
                {
                    tabla.ColumnsDefinition(col =>
                    {
                        col.RelativeColumn(1.8f);
                        col.RelativeColumn(2.2f);
                        col.RelativeColumn(1.8f);
                        col.RelativeColumn(2.2f);
                    });

                    FilaDoble(tabla, "Radio (r)", $"{rTxt} m ({Math.Round(calculo.RadioM * 1000, 0)} mm)", "Diámetro (D)", $"{dTxt} m ({Math.Round(calculo.DiametroM * 1000, 0)} mm)");
                    FilaDoble(tabla, "Longitud / Altura (L)", $"{lTxt} m ({Math.Round(calculo.LongitudM * 1000, 0)} mm)", "Tipo de fondo", calculo.TipoFondo);
                    FilaDoble(tabla, "Volumen cilindro", $"{vCilTxt} m³", $"Volumen fondo ({calculo.TipoFondo})", $"{vFonTxt} m³");
                    FilaDoble(tabla, "Volumen total", $"{vTotTxt} m³", "Capacidad total", $"{litrosTxt} Litros");
                    FilaDoble(tabla, "Desarrollo lámina (P)", $"{pTxt} m", "Área del cuerpo (A)", $"{aTxt} m² ({calculo.CantidadHojas} hojas {medidaHojaTexto})");
                });
            });
        }

        private static void ComponerTablaFormulas(
            ColumnDescriptor cuerpo,
            CalculoTanque calculo,
            decimal areaHoja)
        {
            string rTxt = FormatearDecimal(calculo.RadioM, 4);
            string lTxt = FormatearDecimal(calculo.LongitudM, 4);
            string dTxt = FormatearDecimal(calculo.DiametroM, 4);
            string vCilTxt = FormatearDecimal(calculo.VolumenCilindroM3, 4);
            string vFonTxt = FormatearDecimal(calculo.VolumenFondoM3, 4);
            string litrosTxt = FormatearNumero(calculo.LitrosTanque);
            string pTxt = FormatearDecimal(calculo.PerimetroM, 4);
            string aTxt = FormatearDecimal(calculo.AreaLaminaM2, 4);
            string aHojaTxt = FormatearDecimal(areaHoja, 4);

            string formulaFondo;
            string sustitucionFondo;
            if (calculo.TipoFondo == "Cónico")
            {
                decimal hc = Math.Round(0.25m * calculo.DiametroM, 4);
                formulaFondo = "V_fondo = (1/3) · π · r² · h_c  (h_c = 0.25·D)";
                sustitucionFondo = $"(1/3) × 3.14159 × ({rTxt})² × {FormatearDecimal(hc, 4)}";
            }
            else if (calculo.TipoFondo == "Toriesférico")
            {
                formulaFondo = "V_fondo = 0.0847 · D³  (ASME F&D)";
                sustitucionFondo = $"0.0847 × ({dTxt})³";
            }
            else
            {
                formulaFondo = "V_fondo = 0  (fondo plano)";
                sustitucionFondo = "Sin aportación adicional de volumen";
            }

            cuerpo.Item().Column(bloqueFormulas =>
            {
                bloqueFormulas.Item().Text("2. MEMORIA DE CÁLCULO Y FÓRMULAS MATEMÁTICAS UTILIZADAS")
                    .FontSize(9f).Bold().FontColor(ParametrosPdf.ColorPrimario);
                bloqueFormulas.Item().PaddingTop(1).LineHorizontal(0.5f).LineColor(ParametrosPdf.ColorSecundario);
                bloqueFormulas.Item().PaddingTop(3).Table(tabla =>
                {
                    tabla.ColumnsDefinition(col =>
                    {
                        col.RelativeColumn(2.1f);
                        col.RelativeColumn(2.6f);
                        col.RelativeColumn(2.6f);
                        col.RelativeColumn(1.7f);
                    });

                    tabla.Header(cabecera =>
                    {
                        cabecera.Cell().Element(CeldaEncabezado).Text("MAGNITUD");
                        cabecera.Cell().Element(CeldaEncabezado).Text("FÓRMULA");
                        cabecera.Cell().Element(CeldaEncabezado).Text("SUSTITUCIÓN");
                        cabecera.Cell().Element(CeldaEncabezado).AlignRight().Text("RESULTADO");
                    });

                    if (calculo.ModoCalculo == "por_capacidad")
                    {
                        decimal vDeseado = Math.Round(calculo.LitrosDeseados / 1000m, 4);
                        FilaFormula(tabla, "Despeje de radio", "r = raiz(V / (π · L))", $"raiz({FormatearDecimal(vDeseado, 4)} / (3.14159 × {lTxt}))", $"{rTxt} m");
                    }

                    FilaFormula(tabla, "Diámetro", "D = 2 · r", $"2 × {rTxt} m", $"{dTxt} m");
                    FilaFormula(tabla, "Volumen cilindro", "V_cil = π · r² · L", $"3.14159 × ({rTxt})² × {lTxt}", $"{vCilTxt} m³");
                    FilaFormula(tabla, $"Fondo {calculo.TipoFondo}", formulaFondo, sustitucionFondo, $"{vFonTxt} m³");
                    FilaFormula(tabla, "Volumen y litros", "V_tot = V_cil + V_fondo", $"({vCilTxt} + {vFonTxt}) × 1,000", $"{litrosTxt} L");
                    FilaFormula(tabla, "Desarrollo (perímetro)", "P = π · D", $"3.14159 × {dTxt} m", $"{pTxt} m");
                    FilaFormula(tabla, "Área cuerpo / Hojas", "A = P · L  |  N = redondeo sup.(A / A_hoja)", $"{pTxt} × {lTxt} = {aTxt} m² / {aHojaTxt} m²", $"{calculo.CantidadHojas} hoja(s)");
                });
            });
        }
    }
}
