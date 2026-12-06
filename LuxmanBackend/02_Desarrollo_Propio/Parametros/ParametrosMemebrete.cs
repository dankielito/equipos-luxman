namespace LuxmanErp.Parametros
{
    /// <summary>
    /// Parámetros de formato PDF, nomenclatura de archivos y mensajes de respuesta
    /// utilizados por MemebreteController (/api/memebretes).
    /// </summary>
    public static class ParametrosMemebrete
    {
        // Tipo MIME y nomenclatura de folios/archivos PDF de cotización con membrete
        public const string MimePdf = "application/pdf";
        public const string PrefijoFolioMemebrete = "MEM-";
        public const string PrefijoArchivoCotizacion = "Cotizacion_MEM-";
        public const string NombreClientePorDefecto = "Cliente";

        // Mensajes estándar de respuesta del asistente de cotizaciones y papelera
        public const string MensajeRespuestaNuevaCotizacion =
            "Listo, aquí está tu cotización en PDF. Los textos son editables directamente sobre el documento.";
        public const string MensajeMovidoPapelera = "Cotización movida a la papelera.";
        public const string MensajeEliminadoPermanente = "Cotización eliminada permanentemente.";
    }
}
