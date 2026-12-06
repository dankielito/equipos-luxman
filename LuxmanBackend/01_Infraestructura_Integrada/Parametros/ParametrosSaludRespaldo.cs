namespace LuxmanErp.Infraestructura.Parametros
{
    /// <summary>
    /// Tiempos límite de verificación en vivo, nombres de motores y constantes de respaldo JSON
    /// utilizados por SaludRespaldoService.
    /// </summary>
    public static class ParametrosSaludRespaldo
    {
        // Nombre descriptivo incluido en el paquete JSON de respaldo administrativo
        public const string NombreSistemaRespaldo =
            "Equipos Inoxidables Luxman — ERP & Portal Corporativo";

        // Nombres visibles de los componentes monitoreados en /api/admin/salud
        public const string ServicioPostgres = "PostgreSQL 15";
        public const string ServicioMongo = "MongoDB 7";
        public const string ServicioSmtp = "Correo SMTP";
        public const string EstadoOperativo = "Operativo";
        public const string EstadoError = "Error";

        // Tiempos máximos de espera (segundos) en pruebas de conectividad en vivo
        public const int TimeoutPostgresSegundos = 5;
        public const int TimeoutMongoSegundos = 4;
        public const int TimeoutSmtpSegundos = 5;

        // Valores de respaldo para conexión local de MongoDB
        public const string CadenaMongoPorDefecto = "mongodb://localhost:27017";
        public const string ClaveConfigBaseDatosMongo = "Mongo:Database";
        public const string BaseDatosMongoPorDefecto = "luxman";
    }
}
