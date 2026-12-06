using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using iText.Forms;
using iText.Forms.Fields;
using iText.IO.Font.Constants;
using iText.Kernel.Font;
using iText.Kernel.Pdf;
using LetraPdf = UglyToad.PdfPig.Content.Letter;
using DocIText = iText.Kernel.Pdf.PdfDocument;
using DocPdfPig = UglyToad.PdfPig.PdfDocument;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Detección geométrica de renglones con PdfPig y superposición de campos AcroForm
    /// editables mediante iText 9 sobre el documento PDF con membrete.
    /// </summary>
    public partial class MemebretePdfService
    {
        private record DatosLinea(
            int Pagina,
            string Texto,
            double X,
            double Y,
            double Ancho,
            double Alto,
            double Tamano,
            bool Negrita);

        private static byte[] PonerCamposEditables(byte[] pdfBase)
        {
            var lineasDetectadas = new List<DatosLinea>();

            using (var documentoPig = DocPdfPig.Open(pdfBase))
            {
                foreach (var pagina in documentoPig.GetPages())
                {
                    var letrasBlancas = pagina.Letters
                        .Where(letra => !string.IsNullOrEmpty(letra.Value) && EsLetraBlanca(letra))
                        .OrderByDescending(letra => letra.StartBaseLine.Y)
                        .ToList();

                    var renglones = new List<List<LetraPdf>>();
                    foreach (var letra in letrasBlancas)
                    {
                        if (renglones.Count > 0 &&
                            Math.Abs(renglones[^1][0].StartBaseLine.Y - letra.StartBaseLine.Y) < letra.PointSize * 0.4)
                            renglones[^1].Add(letra);
                        else
                            renglones.Add(new List<LetraPdf> { letra });
                    }

                    foreach (var renglon in renglones)
                    {
                        var ordenadas = renglon.OrderBy(letra => letra.StartBaseLine.X).ToList();
                        var constructorTexto = new StringBuilder();
                        LetraPdf? letraPrevia = null;

                        foreach (var letra in ordenadas)
                        {
                            if (letraPrevia != null)
                            {
                                double espacio = letra.StartBaseLine.X - letraPrevia.EndBaseLine.X;
                                if (espacio > letra.PointSize * 0.18 && !letraPrevia.Value.EndsWith(" ") && letra.Value != " ")
                                    constructorTexto.Append(' ');
                            }
                            constructorTexto.Append(letra.Value);
                            letraPrevia = letra;
                        }

                        string textoRenglon = constructorTexto.ToString().Trim();
                        if (textoRenglon.Length == 0) continue;

                        double tamano = ordenadas.Max(letra => letra.PointSize);
                        double posIzq = ordenadas.Min(letra => letra.StartBaseLine.X);
                        double posDer = ordenadas.Max(letra => letra.EndBaseLine.X);
                        double posY = ordenadas.Average(letra => letra.StartBaseLine.Y);
                        bool esNegrita = ordenadas.Any(letra => (letra.FontName ?? "").Contains("Bold", StringComparison.OrdinalIgnoreCase));

                        lineasDetectadas.Add(new DatosLinea(pagina.Number, textoRenglon, posIzq, posY, posDer - posIzq, tamano * 1.4, tamano, esNegrita));
                    }
                }
            }

            using var flujoSalida = new MemoryStream();
            using (var lectorPdf = new PdfReader(new MemoryStream(pdfBase)))
            using (var escritorPdf = new PdfWriter(flujoSalida))
            using (var docEditable = new DocIText(lectorPdf, escritorPdf))
            {
                var formulario = PdfAcroForm.GetAcroForm(docEditable, true);
                var fuenteNormal = PdfFontFactory.CreateFont(StandardFonts.HELVETICA);
                var fuenteNegrita = PdfFontFactory.CreateFont(StandardFonts.HELVETICA_BOLD);

                int contador = 1;
                foreach (var linea in lineasDetectadas)
                {
                    float anchoPagina = docEditable.GetPage(linea.Pagina).GetPageSize().GetWidth();
                    float posX = (float)linea.X - 2f;
                    float anchoCampo = Math.Min((float)(linea.Ancho * 1.12 + 10), anchoPagina - 20f - posX);
                    float posY = (float)(linea.Y - linea.Tamano * 0.32);

                    var campoTexto = new TextFormFieldBuilder(docEditable, $"campo_{contador++}")
                        .SetWidgetRectangle(new iText.Kernel.Geom.Rectangle(posX, posY, anchoCampo, (float)linea.Alto))
                        .SetPage(linea.Pagina)
                        .CreateText();

                    campoTexto.SetFont(linea.Negrita ? fuenteNegrita : fuenteNormal);
                    campoTexto.SetFontSize((float)linea.Tamano);
                    campoTexto.SetValue(linea.Texto);
                    formulario.AddField(campoTexto);
                }

                formulario.SetNeedAppearances(true);
            }

            return flujoSalida.ToArray();
        }

        private static bool EsLetraBlanca(LetraPdf letra)
        {
            try
            {
                var (rojo, verde, azul) = letra.Color.ToRGBValues();
                return rojo > 0.97 && verde > 0.97 && azul > 0.97;
            }
            catch
            {
                return false;
            }
        }
    }
}
