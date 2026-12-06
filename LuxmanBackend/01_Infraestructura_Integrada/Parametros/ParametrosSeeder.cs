namespace LuxmanErp.Infraestructura.Parametros
{
    public record SemillaClienteInfo(
        string Nombre,
        string Sector,
        string Rfc,
        string Telefono,
        string Correo,
        bool Descuento);

    public record AjusteEntrega2026Info(
        string NombreProyecto,
        string FechaCreacion,
        string FechaCierre,
        string FechaEntrega,
        string FolioFacturaPreferido,
        string ReceptorActa,
        string PuestoActa,
        string ObservacionesActa);

    /// <summary>
    /// Constantes fiscales, catálogo semilla de 10 clientes industriales y ajustes de corte 2026
    /// utilizados por HistoricoComercialSeeder.
    /// </summary>
    public static class ParametrosSeeder
    {
        public const decimal TasaIva = 0.16m;
        public const string FirmaHistoricaBase64 = "";
        public const string PrefijoGarabatoHistorico =
            "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAUAAAABkCAYAAAD32uk+";

        // Valores CFDI predeterminados para proyectos históricos facturados
        public const string UsoCfdiSemilla = "I08 - Otra maquinaria y equipo";
        public const string RegimenFiscalSemilla = "601 - General de Ley Personas Morales";
        public const string MetodoPagoPorDefecto = "PUE";
        public const string FormaPagoSemilla = "03 - Transferencia electrónica";

        // Catálogo inicial de 10 clientes industriales mexicanos realistas
        public static readonly SemillaClienteInfo[] CatalogoClientes =
        {
            new("Cosméticos Naturales Ideal SA de CV", "Cosmética", "CNI1405228H4", "55 5389 4120", "compras@cosmeticosideal.com.mx", false),
            new("Farbe SA de CV", "Química", "FAR081113K92", "55 5714 8830", "ingenieria@farbemexico.com", false),
            new("Lácteos del Norte SA de CV", "Agroalimentaria", "LNO010101ABC", "81 1234 5678", "compras@lacteosdelnorte.com", true),
            new("Laboratorios BioFarma del Bajío SA de CV", "Farmacéutica", "LBB160309M41", "477 718 9045", "planta@biofarmabajio.mx", false),
            new("Alimentos y Derivados La Huasteca SA de CV", "Agroalimentaria", "ADL120817P76", "444 824 6310", "proyectos@lahuastecaalimentos.com", false),
            new("Dermocosmética Botánica de Occidente SA de CV", "Cosmética", "DBO190225T18", "33 3615 7420", "adquisiciones@dermobotanica.mx", false),
            new("Especialidades Químicas Ecatepec SA de CV", "Química", "EQE110704R53", "55 5836 2291", "gerencia.planta@equimecatepec.com.mx", false),
            new("Ingeniería en Aguas Industriales del Centro SA de CV", "Tratamiento de Aguas", "IAI150930V69", "442 215 4870", "operaciones@aguasdelcentro.mx", false),
            new("Farmacéutica Sanitaria Metropolitana SA de CV", "Farmacéutica", "FSM130412J85", "55 5547 9302", "mantenimiento@farmametropolitana.com", false),
            new("Procesadora Agroindustrial de Puebla SA de CV", "Agroalimentaria", "PAP171019L34", "222 248 5190", "compras@agropuebla.com.mx", false),
        };

        // Entregas cerradas en la migración de 4 proyectos activos a 1 único activo en taller
        public static readonly AjusteEntrega2026Info[] EntregasPorCerrar2026 =
        {
            new(
                "Tanque Enchaquetado Pasteurizador 1,200 L Fondo Cónico",
                "2026-07-08 10:00:00",
                "2026-07-14 14:30:00",
                "2026-08-21",
                "FAC-2026-004",
                "Ing. Mauricio Téllez",
                "Gerente de Planta",
                "Tanque enchaquetado pasteurizador entregado con pruebas de presión en chaqueta aprobadas."),
            new(
                "Reactor Sanitario 500 L Fondo Toriesférico AISI 316L",
                "2026-08-19 11:45:00",
                "2026-08-25 16:00:00",
                "2026-10-02",
                "FAC-2026-005",
                "Ing. Gabriela Morales",
                "Jefa de Validación Sanitaria",
                "Reactor sanitario AISI 316L entregado con dossier de pulido sanitario y certificados de colada."),
            new(
                "Reactor de Resinas 1,500 L Acero Inoxidable 316L",
                "2026-09-30 12:10:00",
                "2026-10-05 17:30:00",
                "2026-11-13",
                "FAC-2026-006",
                "Ing. Arturo Peñaloza",
                "Superintendente de Ingeniería",
                "Reactor de resinas 316L entregado en planta y recibido de entera conformidad.")
        };
    }
}
