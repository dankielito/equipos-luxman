namespace LuxmanErp.Parametros
{
    /// <summary>
    /// Catálogo oficial de sectores industriales, registros semilla, claves de migración
    /// y límites de validación utilizados por ClienteService.
    /// </summary>
    public static class ParametrosClientes
    {
        // Catálogo oficial de sectores industriales del ERP Luxman
        public static readonly string[] SectoresValidos =
        {
            "Agroalimentaria",
            "Farmacéutica",
            "Cosmética",
            "Química",
            "Petroquímica",
            "Tratamiento de aguas",
            "Minería",
            "Energía",
            "Construcción Industrial",
            "Otro"
        };

        // Clientes iniciales precargados una única vez en nuevas instalaciones
        public static readonly (string Nombre, string Contacto, string Sector)[] ClientesSemilla =
        {
            ("Cosméticos Naturales Ideal SA de CV", "Ing. Minerva Hernández", "Cosmética"),
            ("Farbe SA de CV", "Por definir", "Química")
        };

        // Valores predeterminados y claves de control de semillas idempotentes
        public const string SectorPorDefecto = "Otro";
        public const string ContactoPorDefecto = "Por definir";
        public const string ContactoSemillaMinerva = "Ing. Minerva Hernández";
        public const string ClaveSemillaClientes = "clientes_iniciales_luxman_v1";
        public const string ClaveSemillaSectores = "clientes_sectores_v1";
        public const string ClaveSemillaContactos = "clientes_nombre_contacto_v1";

        // Límites de longitud de columnas en PostgreSQL
        public const int MaxLongitudNombreCliente = 150;
        public const int MaxLongitudContacto = 200;
        public const int MaxLongitudRfc = 20;
        public const int MaxLongitudTelefono = 30;
        public const int MaxLongitudCorreo = 150;

        // Cláusula RETURNING estándar para operaciones INSERT/UPDATE sobre clientes
        public const string ReturningColumnasCliente =
            "RETURNING id_cliente, nombre_cliente, COALESCE(NULLIF(TRIM(nombre_contacto), ''), 'Por definir'), sector, rfc_cliente, telefono, correo, tiene_descuento, fecha_alta;";
    }
}
