namespace LuxmanErp.Services
{
    /// <summary>
    /// Catálogo histórico comercial del ejercicio 2025 (22 proyectos: 10 entregados con acta y 12 rechazados).
    /// </summary>
    public partial class HistoricoComercialSeeder
    {
        private static SemillaProyecto[] ObtenerProyectosSemilla2025() => new SemillaProyecto[]
        {
            new(1, "Lácteos del Norte SA de CV", "Tanque de Recepción Sanitario 1,500 L Fondo Cónico", "Agroalimentaria", 124000m,
                "APROBADO", "Entregado", 50m, "2025-01-10 10:15:00", "2025-01-15 16:30:00", "2025-02-14",
                "FACTURADO_TOTAL", "FAC-2025-001", "PUE", "2025-02-14 14:10:00",
                "Ing. Gerardo Villarreal", "Jefe de Planta Láctea", "Tanque sanitario AISI 304 recibido con pruebas hidrostáticas aprobadas."),

            new(2, "Dermocosmética Botánica de Occidente SA de CV", "Marmita Fundidora de Ceras 300 L AISI 304", "Cosmética", 96000m,
                "RECHAZADO", "Cotizado", 0m, "2025-01-22 11:20:00", "2025-02-04 13:00:00", null),

            new(3, "Cosméticos Naturales Ideal SA de CV", "Marmita Enchaquetada con Agitación 500 L", "Cosmética", 142000m,
                "APROBADO", "Entregado", 50m, "2025-02-05 09:45:00", "2025-02-11 17:10:00", "2025-03-18",
                "FACTURADO_TOTAL", "FAC-2025-002", "PUE", "2025-03-18 14:15:00",
                "Ing. Claudia Mondragón", "Gerente de Producción Cosmética", "Marmita recibida con chaqueta térmica y acabado espejo interior."),

            new(4, "Especialidades Químicas Ecatepec SA de CV", "Tanque Dosificador de Reactivos 800 L AISI 316", "Química", 118000m,
                "RECHAZADO", "Cotizado", 0m, "2025-02-18 12:00:00", "2025-03-03 10:30:00", null),

            new(5, "Laboratorios BioFarma del Bajío SA de CV", "Tanque de Preparación Estéril 600 L Fondo Toriesférico", "Farmacéutica", 156000m,
                "APROBADO", "Entregado", 50m, "2025-03-04 11:30:00", "2025-03-10 15:20:00", "2025-04-15",
                "FACTURADO_TOTAL", "FAC-2025-003", "PUE", "2025-04-15 14:00:00",
                "QFB Mariana Solís", "Aseguramiento de Calidad", "Equipo validado en sitio con rugosidad sanitaria conforme a especificación."),

            new(6, "Alimentos y Derivados La Huasteca SA de CV", "Tina Quesera Sanitaria 600 L Fondo Plano", "Agroalimentaria", 84000m,
                "RECHAZADO", "Cotizado", 0m, "2025-03-19 15:40:00", "2025-04-02 11:15:00", null),

            new(7, "Ingeniería en Aguas Industriales del Centro SA de CV", "Tanque Pulmón de Agua Osmotizada 2,000 L", "Tratamiento de Aguas", 132000m,
                "APROBADO", "Entregado", 50m, "2025-04-03 09:30:00", "2025-04-09 18:00:00", "2025-05-16",
                "FACTURADO_TOTAL", "FAC-2025-004", "PUE", "2025-05-16 14:30:00",
                "Ing. Héctor Domínguez", "Coordinador de Operaciones", "Tanque vertical de 2,000 L instalado y conectado a red de agua purificada."),

            new(8, "Farmacéutica Sanitaria Metropolitana SA de CV", "Tanque Colector Sanitario 1,000 L AISI 316L", "Farmacéutica", 158000m,
                "RECHAZADO", "Cotizado", 0m, "2025-04-17 16:15:00", "2025-05-02 11:40:00", null),

            new(9, "Farbe SA de CV", "Tanque Mezclador Químico 1,200 L AISI 316", "Química", 148000m,
                "APROBADO", "Entregado", 60m, "2025-05-06 10:30:00", "2025-05-12 16:45:00", "2025-06-19",
                "FACTURADO_TOTAL", "FAC-2025-005", "PUE", "2025-06-19 14:20:00",
                "Ing. Arturo Peñaloza", "Superintendente de Ingeniería", "Entrega conforme con dossier de soldadura TIG y certificado de material 316."),

            new(10, "Procesadora Agroindustrial de Puebla SA de CV", "Tanque Mezclador de Jarabes 1,000 L", "Agroalimentaria", 112000m,
                "RECHAZADO", "Cotizado", 0m, "2025-05-21 13:10:00", "2025-06-04 12:30:00", null),

            new(11, "Alimentos y Derivados La Huasteca SA de CV", "Mezcladora Horizontal Inoxidable 500 L", "Agroalimentaria", 138000m,
                "APROBADO", "Entregado", 50m, "2025-06-09 11:00:00", "2025-06-16 15:45:00", "2025-07-22",
                "FACTURADO_TOTAL", "FAC-2025-006", "PUE", "2025-07-22 14:00:00",
                "Ing. Rubén Castellanos", "Jefe de Mantenimiento", "Mezcladora horizontal entregada con motorreductor trifásico y guarda de seguridad."),

            new(12, "Cosméticos Naturales Ideal SA de CV", "Tanque Almacenamiento Glicerina 1,500 L", "Cosmética", 108000m,
                "RECHAZADO", "Cotizado", 0m, "2025-06-25 10:50:00", "2025-07-09 13:25:00", null),

            new(13, "Farmacéutica Sanitaria Metropolitana SA de CV", "Tanque Móvil Sanitario 400 L Acabado Espejo", "Farmacéutica", 115000m,
                "APROBADO", "Entregado", 50m, "2025-07-11 10:20:00", "2025-07-17 16:00:00", "2025-08-25",
                "FACTURADO_TOTAL", "FAC-2025-007", "PUE", "2025-08-25 14:10:00",
                "Ing. Gabriela Morales", "Jefa de Validación Sanitaria", "Tanque móvil sanitario recibido con rodajas grado farmacéutico y tapa hermética."),

            new(14, "Farbe SA de CV", "Sistema de Agitación Turbina Inoxidable 1,500 L", "Química", 82000m,
                "RECHAZADO", "Cotizado", 0m, "2025-07-28 12:40:00", "2025-08-11 10:00:00", null),

            new(15, "Procesadora Agroindustrial de Puebla SA de CV", "Marmita de Volteo Sanitaria 400 L AISI 304", "Agroalimentaria", 119000m,
                "APROBADO", "Entregado", 50m, "2025-08-12 09:40:00", "2025-08-18 17:00:00", "2025-09-24",
                "FACTURADO_TOTAL", "FAC-2025-008", "PUE", "2025-09-24 14:30:00",
                "Ing. Mauricio Téllez", "Gerente de Planta", "Marmita de volteo entregada de conformidad y probada en línea de cocción."),

            new(16, "Ingeniería en Aguas Industriales del Centro SA de CV", "Filtro Multimedia en Acero Inoxidable 304 de 1,500 L", "Tratamiento de Aguas", 129000m,
                "RECHAZADO", "Cotizado", 0m, "2025-08-27 14:20:00", "2025-09-10 16:10:00", null),

            new(17, "Dermocosmética Botánica de Occidente SA de CV", "Tanque Emulsionador Cosmético 500 L", "Cosmética", 136000m,
                "APROBADO", "Entregado", 50m, "2025-09-11 10:15:00", "2025-09-17 16:20:00", "2025-10-27",
                "FACTURADO_TOTAL", "FAC-2025-009", "PUE", "2025-10-27 14:15:00",
                "Lic. Valeria Ochoa", "Directora de Operaciones", "Equipo recibido con registro sanitario y férulas Clamp completas."),

            new(18, "Lácteos del Norte SA de CV", "Tanque Isotérmico de Crema 1,200 L", "Agroalimentaria", 145000m,
                "RECHAZADO", "Cotizado", 0m, "2025-09-29 11:05:00", "2025-10-13 12:15:00", null),

            new(19, "Especialidades Químicas Ecatepec SA de CV", "Tanque de Neutralización 1,500 L AISI 316", "Química", 152000m,
                "APROBADO", "Entregado", 50m, "2025-10-15 10:25:00", "2025-10-21 17:05:00", "2025-11-28",
                "FACTURADO_TOTAL", "FAC-2025-010", "PUE", "2025-11-28 14:20:00",
                "Ing. Fernando Alcántara", "Gerente de Planta", "Tanque de neutralización entregado y recibido de conformidad en planta Ecatepec."),

            new(20, "Laboratorios BioFarma del Bajío SA de CV", "Recipiente Presurizado Sanitario 250 L AISI 316L", "Farmacéutica", 134000m,
                "RECHAZADO", "Cotizado", 0m, "2025-10-30 15:10:00", "2025-11-14 11:30:00", null),

            new(21, "Alimentos y Derivados La Huasteca SA de CV", "Tolva Cónica Dosificadora Inoxidable 800 L", "Agroalimentaria", 88000m,
                "RECHAZADO", "Cotizado", 0m, "2025-11-18 10:30:00", "2025-12-02 14:00:00", null),

            new(22, "Dermocosmética Botánica de Occidente SA de CV", "Tanque Pulmón de Hidrolatos 1,000 L", "Cosmética", 98000m,
                "RECHAZADO", "Cotizado", 0m, "2025-12-04 12:15:00", "2025-12-18 16:30:00", null)
        };
    }
}
