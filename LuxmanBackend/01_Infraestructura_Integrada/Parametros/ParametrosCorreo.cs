namespace LuxmanErp.Infraestructura.Parametros
{
    /// <summary>
    /// Variables de entorno, puertos/host SMTP por defecto, tiempos de espera y datos
    /// institucionales utilizados por NotificacionCorreoService.
    /// </summary>
    public static class ParametrosCorreo
    {
        // Claves de variables de entorno y configuración SMTP
        public const string EnvSmtpHost = "SMTP_HOST";
        public const string EnvSmtpPort = "SMTP_PORT";
        public const string EnvSmtpUser = "SMTP_USER";
        public const string EnvSmtpPass = "SMTP_PASS";
        public const string EnvSmtpDestino = "SMTP_DESTINO";
        public const string EnvAppBaseUrl = "APP_BASE_URL";

        // Valores de red y transporte SMTP por defecto (Hostinger SSL implícito 465 / STARTTLS 587)
        public const string HostSmtpPorDefecto = "smtp.hostinger.com";
        public const int PuertoSslImplicito = 465;
        public const int PuertoStartTls = 587;
        public const int TimeoutSmtpSegundos = 30;
        public const int TimeoutSmtpMilisegundos = 30000;
        public const string DominioEhlo = "luxman.tech";

        // Identidad institucional y enlaces corporativos para plantillas HTML
        public const string NombreRemitente = "Equipos Inoxidables Luxman";
        public const string CorreoDestinoPorDefecto = "equipos@luxman.tech";
        public const string UrlPortalPorDefecto = "https://luxman.tech";
        public const string TelefonoWhatsApp = "5215530279919";
        public const string MimePdf = "application/pdf";
    }
}
