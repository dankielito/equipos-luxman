namespace LuxmanErp.Parametros
{
    /// <summary>
    /// Parámetros, límites de archivo, reglas de PIN, tipos MIME y acciones de auditoría
    /// utilizados por AdminController (/api/admin).
    /// </summary>
    public static class ParametrosAdmin
    {
        // Encabezado HTTP de sesión de administrador y retardo anti-fuerza bruta en login
        public const string HeaderTokenAdmin = "X-Admin-Token";
        public const int RetardoLoginFallidoMs = 1000;

        // Límite máximo de tamaño para carga/reemplazo de fotografías del catálogo (15 MB)
        public const long LimiteSubidaImagenBytes = 15_728_640L;

        // Configuración del PIN numérico del Director General
        public const int LongitudPinDirector = 5;
        public const string PatronPinDirector = @"^\d{5}$";

        // Límite de consulta de eventos en la bitácora de auditoría
        public const int LimiteRegistrosBitacora = 300;

        // Tipos MIME y prefijos de archivos descargables (respaldo JSON y actas PDF)
        public const string MimeJsonRespaldo = "application/json; charset=utf-8";
        public const string MimePdf = "application/pdf";
        public const string PrefijoArchivoRespaldo = "luxman_respaldo_";
        public const string PrefijoArchivoActaPdf = "Acta_Entrega_Luxman_";
        public const string TextoSinCliente = "Sin cliente";

        // Claves de acciones registradas en la bitácora de auditoría administrativa
        public const string AccionInicioSesion = "INICIO_SESION";
        public const string AccionSubidaImagen = "SUBIDA_IMAGEN";
        public const string AccionReemplazoImagen = "REEMPLAZO_IMAGEN";
        public const string AccionEliminacionImagen = "ELIMINACION_IMAGEN";
        public const string AccionCambioPin = "CAMBIO_PIN";
        public const string AccionDescargaRespaldo = "DESCARGA_RESPALDO";
        public const string AccionPapeleraActa = "PAPELERA_ACTA";
        public const string AccionRestauracionActa = "RESTAURACION_ACTA";
        public const string AccionEliminacionActa = "ELIMINACION_ACTA";
    }
}
