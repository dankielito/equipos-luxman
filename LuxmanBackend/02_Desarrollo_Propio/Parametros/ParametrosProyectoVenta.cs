using System.Text.RegularExpressions;

namespace LuxmanErp.Parametros
{
    /// <summary>
    /// Parámetros de validación de folio público, facturación PDF y mensajes estándar
    /// utilizados por ProyectoVentaController (/api/proyectos_venta).
    /// </summary>
    public static class ParametrosProyectoVenta
    {
        // Validación estricta del formato de folio público LUX-YYYY-NNN
        public const int LongitudFolioEstricto = 12;
        public const string PatronFolioEstricto = @"^LUX-\d{4}-\d{3}$";

        public static readonly Regex RegexFolioEstricto = new(
            PatronFolioEstricto,
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant | RegexOptions.Compiled);

        // Estados y descarga de factura en PDF
        public const string EstadoFacturacionPendiente = "PENDIENTE";
        public const string MimePdf = "application/pdf";
        public const string PrefijoArchivoFactura = "Factura_";

        // Mensajes estándar de confirmación en operaciones de papelera
        public const string MensajeMovidoPapelera = "Proyecto movido a la papelera.";
        public const string MensajeEliminadoPermanente = "Proyecto eliminado permanentemente.";
    }
}
