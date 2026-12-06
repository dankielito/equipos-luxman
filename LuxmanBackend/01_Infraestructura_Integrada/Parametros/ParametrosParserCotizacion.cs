using System.Text.RegularExpressions;

namespace LuxmanErp.Infraestructura.Parametros
{
    /// <summary>
    /// Expresiones regulares compiladas y etiquetas canónicas utilizadas por TextoCotizacionParser
    /// para interpretar encabezados, montos e instrucciones de corrección en el chat de membretes.
    /// </summary>
    public static class ParametrosParserCotizacion
    {
        public const string NombreClientePorDefecto = "Cliente sin nombre";
        public const string PrefijoCanonicoCliente = "Para: ";
        public const string PrefijoCanonicoAtencion = "Atención: ";

        public static readonly Regex ExpresionAtencion = new(
            @"^\s*(atenci[oó]n|attn?\.?)\s*:\s*",
            RegexOptions.IgnoreCase | RegexOptions.Compiled);

        public static readonly Regex ExpresionPrefijoCliente = new(
            @"^\s*(?:para\s*:?\s+|(?:cliente|empresa|raz[oó]n social)\s*:\s*)",
            RegexOptions.IgnoreCase | RegexOptions.Compiled);

        public static readonly Regex ExpresionNoEsNombre = new(
            @"^\s*([-•*·]|\d|\$)",
            RegexOptions.Compiled);

        public static readonly Regex ExpresionCorreccion = new(
            @"^\s*(?:por favor[,\s]+)?(?:corrig[eé]|corregir|cambia|modifica|actualiza)\s+(?:solo\s+|solamente\s+|únicamente\s+|unicamente\s+)?(?:el\s+|la\s+|los\s+|las\s+)?(?<campo>.+?)\s+(?:a|por|con)\s+(?<valor>.+?)\s*$",
            RegexOptions.IgnoreCase | RegexOptions.Singleline | RegexOptions.Compiled);

        public static readonly Regex ExpresionNumero = new(
            @"\$?\s?\d[\d,]*(?:\.\d+)?",
            RegexOptions.Compiled);
    }
}
