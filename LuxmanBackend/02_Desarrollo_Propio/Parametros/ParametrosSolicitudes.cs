namespace LuxmanErp.Parametros
{
    /// <summary>
    /// Parámetros, límites de tamaño/longitud, formatos permitidos y nombres de acciones
    /// de bitácora utilizados por SolicitudContactoController.
    /// </summary>
    public static class ParametrosSolicitudes
    {
        // Encabezado HTTP de autenticación para sesiones administrativas y directivas
        public const string HeaderTokenAdmin = "X-Admin-Token";

        // Límites de tamaño de archivo PDF y cuerpo multipart/form-data en envío de correo
        public const long TamanoMaximoPdfBytes = 12L * 1024L * 1024L; // 12 MB
        public const long LimiteMultipartCorreoBytes = 15_728_640L;   // 15 MB
        public const string MimeMultipartFormulario = "multipart/form-data";

        // Firma binaria mágica de documentos PDF (%PDF)
        public const int LongitudMinimaCabeceraPdf = 5;
        public const byte PrefijoBinarioPdf0 = 0x25; // '%'
        public const byte PrefijoBinarioPdf1 = 0x50; // 'P'
        public const byte PrefijoBinarioPdf2 = 0x44; // 'D'
        public const byte PrefijoBinarioPdf3 = 0x46; // 'F'

        // Límites de longitud para envío de correo comercial al cliente
        public const int MaxLongitudAsuntoCorreo = 200;
        public const int MaxLongitudMensajeCorreo = 8000;

        // Límites de longitud y validación de campos públicos de solicitud (Landing Page)
        public const int MaxLongitudNombre = 150;
        public const int MaxLongitudCorreo = 150;
        public const int MaxLongitudTelefono = 30;
        public const int MinDigitosTelefono = 8;
        public const int MaxLongitudEmpresa = 150;
        public const int MaxLongitudTipoEquipo = 100;
        public const int MaxLongitudMensaje = 2000;

        // Expresiones regulares de validación de correo y teléfono
        public const string PatronCorreoValido = @"^[^@\s]+@[^@\s]+\.[^@\s]+$";
        public const string PatronNoDigitos = @"\D";

        // Estados comerciales de solicitud
        public const string EstadoAprobada = "APROBADA";
        public const string EstadoRechazada = "RECHAZADA";

        // Claves de acciones registradas en bitácora de auditoría
        public const string AccionAprobacionSolicitud = "APROBACION_SOLICITUD";
        public const string AccionRechazoSolicitud = "RECHAZO_SOLICITUD";
        public const string AccionEnvioCotizacion = "ENVIO_COTIZACION";
    }
}
