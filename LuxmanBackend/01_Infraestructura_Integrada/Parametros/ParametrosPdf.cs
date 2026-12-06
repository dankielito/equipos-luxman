using System.Text.RegularExpressions;

namespace LuxmanErp.Infraestructura.Parametros
{
    /// <summary>
    /// Paleta corporativa, tipografía/márgenes, nombres de membretes, datos fiscales e institucionales
    /// de Equipos Inoxidables Luxman compartidos por los 5 motores generadores de PDF.
    /// </summary>
    public static class ParametrosPdf
    {
        // Paleta institucional de colores hexadecimales en documentos QuestPDF
        public const string ColorPrimario = "#1F5FA8";
        public const string ColorSecundario = "#2A8BB0";
        public const string ColorFondoSuave = "#EEF4FB";
        public const string ColorFondoNota = "#F8FAFC";
        public const string ColorTextoBase = "#222222";
        public const string ColorTextoGris = "#555555";
        public const string ColorBordeCelda = "#D0D7E2";
        public const string ColorBordeTabla = "#CBD5E1";
        public const string ColorCampoEditable = "#FFFFFF";

        // Archivos gráficos de membrete en assets/membretes/
        public const string ArchivoHeaderMembrete = "header_luxman.png";
        public const string ArchivoFooterMembrete = "footer_luxman.png";

        // Meses en español para fechas cortas y largas en documentos oficiales
        public static readonly string[] Meses =
        {
            "enero", "febrero", "marzo", "abril", "mayo", "junio",
            "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
        };

        // Identificadores de zona horaria del Centro de México (Linux IANA y Windows)
        public static readonly string[] ZonasHorariasMexico =
        {
            "America/Mexico_City",
            "Central Standard Time (Mexico)"
        };

        // Datos corporativos, firma de ingeniería y pie de respaldo institucional
        public const string TituloMarcaRespaldo = "LUXMAN - EQUIMEX";
        public const string RazonSocialEmisor = "EQUIPOS INOXIDABLES LUXMAN";
        public const string NombreDirectorIngenieria = "Ing. Raúl Romero Juárez";
        public const string TextoFirmaMemebrete = "Atte. Ing Raúl Romero Juárez";
        public const string DireccionPieRespaldo =
            "Av. Guadiana 203, Ecatepec Edo. México  •  www.equiposinoxidablesluxman.com";

        // Parámetros fiscales y comerciales en facturas y pre-cotizaciones
        public const decimal TasaIva = 0.16m;
        public const int DiasVigenciaPreCotizacion = 15;
        public const string RfcGenericoNacional = "XAXX010101000";
        public const string RegimenFiscalEmisor = "Régimen Fiscal: 601 - General de Ley Personas Morales";
        public const string LugarExpedicionEmisor = "Lugar de Expedición: C.P. 55140, Ecatepec, Edo. de México";
        public const string ClaveProdServSat = "24111800";
        public const string ClaveUnidadSatPieza = "H87 Pieza";

        // Expresiones regulares para formato de viñetas y subtítulos en MemebretePdfService
        public static readonly Regex ExpresionVineta = new(
            @"^\s*[-•*·]\s+(.*)$",
            RegexOptions.Compiled);

        public static readonly Regex ExpresionTitulo = new(
            @"^\s*(propuesta|cotizaci[oó]n|opci[oó]n|alternativa)\b",
            RegexOptions.IgnoreCase | RegexOptions.Compiled);
    }
}
