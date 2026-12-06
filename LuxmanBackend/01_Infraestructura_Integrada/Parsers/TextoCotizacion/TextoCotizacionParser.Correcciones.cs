using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Detección y aplicación puntual de correcciones conversacionales (montos y campos etiquetados).
    /// </summary>
    public static partial class TextoCotizacionParser
    {
        public static bool EsCorreccion(string mensaje) =>
            ParametrosParserCotizacion.ExpresionCorreccion.IsMatch(mensaje ?? "");

        // busca el campo que pidio cambiar el usuario y reemplaza su valor
        public static Correccion AplicarCorreccion(string textoActual, string instruccion)
        {
            var coincidencia = ParametrosParserCotizacion.ExpresionCorreccion.Match(instruccion ?? "");
            if (!coincidencia.Success)
                return new Correccion(false, textoActual, "No entendí la corrección. Ejemplo: \"corrige solo el precio a $15,000\".");

            string campoBuscado = coincidencia.Groups["campo"].Value.Trim().TrimEnd(':');
            string nuevoValor = coincidencia.Groups["valor"].Value.Trim().TrimEnd('.');
            string campoNormalizado = QuitarAcentos(campoBuscado);

            var lineas = textoActual.Replace("\r\n", "\n").Replace('\r', '\n').Split('\n').ToList();
            var indicesEncontrados = new List<int>();

            for (int i = 0; i < lineas.Count; i++)
            {
                if (QuitarAcentos(lineas[i]).Contains(campoNormalizado))
                    indicesEncontrados.Add(i);
            }

            if (indicesEncontrados.Count == 0)
                return new Correccion(false, textoActual, $"No encontré \"{campoBuscado}\" en el documento.");

            foreach (int i in indicesEncontrados)
            {
                string? lineaModificada = CambiarValorEnLinea(lineas[i], nuevoValor);
                if (lineaModificada == null) continue;

                lineas[i] = lineaModificada;
                string notaExtra = indicesEncontrados.Count > 1
                    ? $" (hay {indicesEncontrados.Count} coincidencias; se corrigió la primera)"
                    : "";
                return new Correccion(true, string.Join("\n", lineas), $"Listo, corregí \"{campoBuscado}\" a {nuevoValor}{notaExtra}.");
            }

            return new Correccion(false, textoActual, $"Encontré \"{campoBuscado}\" pero no tiene un valor que pueda reemplazar.");
        }

        private static string? CambiarValorEnLinea(string linea, string nuevoValor)
        {
            var numeroActual = ParametrosParserCotizacion.ExpresionNumero.Match(linea);
            if (numeroActual.Success)
            {
                string valorFormateado = nuevoValor;
                if (decimal.TryParse(nuevoValor.Replace("$", "").Replace(",", "").Trim(),
                        NumberStyles.Number, CultureInfo.InvariantCulture, out decimal cantidad))
                {
                    bool llevaSignoPesos = numeroActual.Value.TrimStart().StartsWith("$") || nuevoValor.Contains('$');
                    bool llevaDecimales = numeroActual.Value.Contains('.') || nuevoValor.Contains('.');
                    valorFormateado = (llevaSignoPesos ? "$" : "") +
                        cantidad.ToString(llevaDecimales ? "N2" : "N0", CultureInfo.InvariantCulture);
                }
                return linea.Substring(0, numeroActual.Index) + valorFormateado + linea.Substring(numeroActual.Index + numeroActual.Length);
            }

            int posicionDosPuntos = linea.IndexOf(':');
            if (posicionDosPuntos >= 0)
                return linea.Substring(0, posicionDosPuntos + 1) + " " + nuevoValor;

            return null;
        }

        // quita tildes y pasa todo a minusculas para comparar sin fallar por acentos
        private static string QuitarAcentos(string texto)
        {
            var resultado = new StringBuilder();
            foreach (char caracter in texto.Normalize(NormalizationForm.FormD))
            {
                if (CharUnicodeInfo.GetUnicodeCategory(caracter) != UnicodeCategory.NonSpacingMark)
                    resultado.Append(char.ToLowerInvariant(caracter));
            }
            return resultado.ToString();
        }
    }
}
