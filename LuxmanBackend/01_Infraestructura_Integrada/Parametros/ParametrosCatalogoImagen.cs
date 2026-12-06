namespace LuxmanErp.Infraestructura.Parametros
{
    public record SemillaCatalogoInfo(
        int NumeroArchivoOriginal,
        string Sector,
        string CategoriaEquipo,
        int Orden);

    /// <summary>
    /// Sectores oficiales, categorías del carrusel Showcase, mapeo de las 20 fotografías semilla
    /// y reglas de validación binaria utilizados por CatalogoImagenService.
    /// </summary>
    public static class ParametrosCatalogoImagen
    {
        public const long TamanoMaximoBytes = 12L * 1024L * 1024L; // 12 MB
        public const string EnvRutaAlmacenamiento = "CATALOGO_STORAGE_PATH";
        public const string CarpetaAlmacenamientoPorDefecto = "catalogo_imagenes";
        public const string MimeJpegPorDefecto = "image/jpeg";

        public static readonly string[] SectoresOficiales =
        {
            "Agroalimentaria",
            "Farmacéutica",
            "Cosmética",
            "Química"
        };

        public static readonly string[] CategoriasShowcase =
        {
            "Marmitas Industriales",
            "Reactores Químicos",
            "Mezcladoras de Doble Listón",
            "Tanques de Proceso y Almacén",
            "Tanques Enchaquetados",
            "Agitadores Industriales"
        };

        // Mapeo exacto de las 20 fotografías originales agrupadas en las 6 categorías y 4 sectores
        public static readonly SemillaCatalogoInfo[] SemillasIniciales =
        {
            new(1,  "Agroalimentaria", "Marmitas Industriales",        1),
            new(11, "Agroalimentaria", "Marmitas Industriales",        2),
            new(16, "Cosmética",       "Marmitas Industriales",        3),
            new(12, "Química",         "Reactores Químicos",           4),
            new(18, "Química",         "Reactores Químicos",           5),
            new(19, "Química",         "Reactores Químicos",           6),
            new(7,  "Agroalimentaria", "Mezcladoras de Doble Listón",  7),
            new(13, "Agroalimentaria", "Mezcladoras de Doble Listón",  8),
            new(14, "Agroalimentaria", "Mezcladoras de Doble Listón",  9),
            new(15, "Agroalimentaria", "Mezcladoras de Doble Listón", 10),
            new(17, "Farmacéutica",    "Mezcladoras de Doble Listón", 11),
            new(3,  "Farmacéutica",    "Tanques de Proceso y Almacén", 12),
            new(4,  "Farmacéutica",    "Tanques de Proceso y Almacén", 13),
            new(5,  "Farmacéutica",    "Tanques de Proceso y Almacén", 14),
            new(6,  "Farmacéutica",    "Tanques de Proceso y Almacén", 15),
            new(20, "Cosmética",       "Tanques Enchaquetados",        16),
            new(2,  "Cosmética",       "Agitadores Industriales",      17),
            new(8,  "Cosmética",       "Agitadores Industriales",      18),
            new(9,  "Química",         "Agitadores Industriales",      19),
            new(10, "Química",         "Agitadores Industriales",      20)
        };
    }
}
