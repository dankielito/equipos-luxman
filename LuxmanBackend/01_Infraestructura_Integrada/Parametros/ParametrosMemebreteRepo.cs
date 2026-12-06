namespace LuxmanErp.Infraestructura.Parametros
{
    /// <summary>
    /// Nombre de colección, valores de conexión de respaldo y mapeo de campos BSON heredados
    /// utilizados por MemebreteRepository en MongoDB 7.
    /// </summary>
    public static class ParametrosMemebreteRepo
    {
        public const string NombreColeccion = "MemebretesPDF";
        public const string CadenaMongoPorDefecto = "mongodb://localhost:27017";
        public const string ClaveConfigBaseDatosMongo = "Mongo:Database";
        public const string BaseDatosMongoPorDefecto = "luxman";

        // Nombres de campos BSON antiguos migrados al esquema snake_case actual
        public const string CampoAntiguoFecha = "Fecha";
        public const string CampoAntiguoCliente = "NombreCliente";
        public const string CampoAntiguoArchivo = "Archivo";
        public const string CampoAntiguoTexto = "TextoOriginal";
        public const string CampoAntiguoEliminado = "Eliminado";

        public const string CampoNuevoFecha = "fecha_creacion";
        public const string CampoNuevoCliente = "nombre_cliente";
        public const string CampoNuevoArchivo = "archivo_pdf";
        public const string CampoNuevoTexto = "texto_original";
        public const string CampoNuevoEliminado = "eliminado";
    }
}
