using System.Collections.Generic;
using Npgsql;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Catálogo histórico 2026 (18 proyectos) y utilidades auxiliares de depuración de semillas antiguas.
    /// </summary>
    public partial class HistoricoComercialSeeder
    {
        private static SemillaProyecto[] ObtenerProyectosSemilla2026() => new SemillaProyecto[]
        {
            new(23, "Lácteos del Norte SA de CV", "Tanque Pasteurizador Lácteo 1,000 L Fondo Cónico", "Agroalimentaria", 146000m,
                "APROBADO", "Entregado", 50m, "2026-01-14 10:15:00", "2026-01-20 15:40:00", "2026-02-27",
                "FACTURADO_TOTAL", "FAC-2026-001", "PUE", "2026-02-27 14:15:00",
                "Ing. Gerardo Villarreal", "Jefe de Planta Láctea", "Tanque pasteurizador recibido con chaqueta térmica y válvulas sanitarias."),

            new(24, "Procesadora Agroindustrial de Puebla SA de CV", "Tanque de Salmuera Inoxidable 1,200 L AISI 316", "Agroalimentaria", 114000m,
                "RECHAZADO", "Cotizado", 0m, "2026-02-04 10:15:00", "2026-02-18 12:00:00", null),

            new(25, "Ingeniería en Aguas Industriales del Centro SA de CV", "Tanque de Agua Purificada 2,500 L AISI 304", "Tratamiento de Aguas", 139000m,
                "APROBADO", "Entregado", 50m, "2026-03-03 09:40:00", "2026-03-09 16:20:00", "2026-04-17",
                "FACTURADO_TOTAL", "FAC-2026-002", "PUE", "2026-04-17 14:20:00",
                "Ing. Héctor Domínguez", "Coordinador de Operaciones", "Tanque de agua purificada 2,500 L entregado y validado en sitio."),

            new(26, "Cosméticos Naturales Ideal SA de CV", "Marmita Mezcladora de Cremas 300 L", "Cosmética", 105000m,
                "RECHAZADO", "Cotizado", 0m, "2026-03-25 13:30:00", "2026-04-08 11:10:00", null),

            new(27, "Laboratorios BioFarma del Bajío SA de CV", "Tanque de Soluciones Estériles 500 L AISI 316L", "Farmacéutica", 154000m,
                "APROBADO", "Entregado", 50m, "2026-04-21 10:25:00", "2026-04-28 17:05:00", "2026-06-08",
                "FACTURADO_TOTAL", "FAC-2026-003", "PUE", "2026-06-08 14:10:00",
                "QFB Mariana Solís", "Aseguramiento de Calidad", "Tanque estéril AISI 316L recibido con certificado de calidad y acabado sanitario."),

            new(28, "Especialidades Químicas Ecatepec SA de CV", "Tanque Buffer para Solventes 1,000 L AISI 316", "Química", 126000m,
                "RECHAZADO", "Cotizado", 0m, "2026-05-19 11:40:00", "2026-06-02 14:20:00", null),

            new(29, "Farmacéutica Sanitaria Metropolitana SA de CV", "Tanque Móvil de Transferencia Sanitaria 250 L", "Farmacéutica", 86000m,
                "RECHAZADO", "Cotizado", 0m, "2026-06-23 15:00:00", "2026-07-07 10:30:00", null),

            new(30, "Ingeniería en Aguas Industriales del Centro SA de CV", "Tanque Dosificador de Hipoclorito 1,500 L AISI 316", "Tratamiento de Aguas", 135000m,
                "RECHAZADO", "Cotizado", 0m, "2026-07-29 12:10:00", "2026-08-12 16:45:00", null),

            new(31, "Alimentos y Derivados La Huasteca SA de CV", "Tanque Cocedor de Salsas 600 L Fondo Cónico", "Agroalimentaria", 122000m,
                "RECHAZADO", "Cotizado", 0m, "2026-08-26 10:05:00", "2026-09-09 13:15:00", null),

            new(32, "Farbe SA de CV", "Tanque Pulmón de Emulsiones 1,200 L AISI 304", "Química", 109000m,
                "RECHAZADO", "Cotizado", 0m, "2026-09-22 14:30:00", "2026-10-06 11:50:00", null),

            new(33, "Procesadora Agroindustrial de Puebla SA de CV", "Tanque Enchaquetado Pasteurizador 1,200 L Fondo Cónico", "Agroalimentaria", 149000m,
                "APROBADO", "Entregado", 50m, "2026-07-08 10:00:00", "2026-07-14 14:30:00", "2026-08-21",
                "FACTURADO_TOTAL", "FAC-2026-004", "PUE", "2026-08-21 14:15:00",
                "Ing. Mauricio Téllez", "Gerente de Planta", "Tanque enchaquetado pasteurizador entregado con pruebas de presión en chaqueta aprobadas."),

            new(34, "Farmacéutica Sanitaria Metropolitana SA de CV", "Reactor Sanitario 500 L Fondo Toriesférico AISI 316L", "Farmacéutica", 160000m,
                "APROBADO", "Entregado", 60m, "2026-08-19 11:45:00", "2026-08-25 16:00:00", "2026-10-02",
                "FACTURADO_TOTAL", "FAC-2026-005", "PUE", "2026-10-02 14:20:00",
                "Ing. Gabriela Morales", "Jefa de Validación Sanitaria", "Reactor sanitario AISI 316L entregado con dossier de pulido sanitario y certificados de colada."),

            new(35, "Farbe SA de CV", "Reactor de Resinas 1,500 L Acero Inoxidable 316L", "Química", 158000m,
                "APROBADO", "Entregado", 50m, "2026-09-30 12:10:00", "2026-10-05 17:30:00", "2026-11-13",
                "FACTURADO_TOTAL", "FAC-2026-006", "PUE", "2026-11-13 14:10:00",
                "Ing. Arturo Peñaloza", "Superintendente de Ingeniería", "Reactor de resinas 316L entregado en planta y recibido de entera conformidad."),

            new(36, "Cosméticos Naturales Ideal SA de CV", "Tanque de Formulaciones Cosméticas 1,000 L con Agitación", "Cosmética", 138000m,
                "APROBADO", "Soldadura y Pulido Sanitario", 50m, "2026-11-12 09:50:00", "2026-11-17 13:15:00", "2026-12-28"),

            new(37, "Lácteos del Norte SA de CV", "Tanque de Crema Maduradora 800 L Fondo Cónico", "Agroalimentaria", 128000m,
                "COTIZADO", "Cotizado", 0m, "2026-11-19 10:20:00", null, null),

            new(38, "Laboratorios BioFarma del Bajío SA de CV", "Tanque Móvil Estéril 200 L AISI 316L", "Farmacéutica", 80000m,
                "COTIZADO", "Cotizado", 0m, "2026-11-21 15:10:00", null, null),

            new(39, "Ingeniería en Aguas Industriales del Centro SA de CV", "Tanque de Contacto Cloración 2,000 L AISI 316", "Tratamiento de Aguas", 144000m,
                "COTIZADO", "Cotizado", 0m, "2026-11-24 11:05:00", null, null),

            new(40, "Dermocosmética Botánica de Occidente SA de CV", "Marmita Mezcladora de Geles 600 L con Bola CIP", "Cosmética", 151000m,
                "COTIZADO", "Cotizado", 0m, "2026-11-26 16:40:00", null, null)
        };

        private static void LimpiarSemilla2024(NpgsqlConnection conexion, NpgsqlTransaction transaccion)
        {
            using (var limpiarActasAntiguas = new NpgsqlCommand(@"
                DELETE FROM actas_entrega
                WHERE id_proyecto IN (
                    SELECT id_proyecto
                    FROM proyectos_venta
                    WHERE id_solicitud IS NULL
                      AND id_calculo IS NULL
                      AND (EXTRACT(YEAR FROM fecha_creacion) < 2025 OR fecha_creacion <= '2026-11-26 23:59:59')
                );", conexion, transaccion))
            {
                limpiarActasAntiguas.ExecuteNonQuery();
            }

            using var limpiarProyectosAntiguos = new NpgsqlCommand(@"
                DELETE FROM proyectos_venta
                WHERE id_solicitud IS NULL
                  AND id_calculo IS NULL
                  AND (EXTRACT(YEAR FROM fecha_creacion) < 2025 OR fecha_creacion <= '2026-11-26 23:59:59');",
                conexion, transaccion);
            limpiarProyectosAntiguos.ExecuteNonQuery();
        }

        private static void LimpiarGarabatoActasHistoricas(NpgsqlConnection conexion)
        {
            using var cmdLimpiar = new NpgsqlCommand(@"
                UPDATE actas_entrega
                SET firma_base64 = ''
                WHERE firma_base64 LIKE @prefijo_garabato
                   OR firma_base64 LIKE 'data:image/svg%';", conexion);
            cmdLimpiar.Parameters.AddWithValue("prefijo_garabato", PrefijoGarabatoHistorico + "%");
            cmdLimpiar.ExecuteNonQuery();
        }

        private static string AsignarFolioFactura2026(string preferido, HashSet<string> ocupados)
        {
            if (!ocupados.Contains(preferido)) return preferido;
            int n = 1;
            while (ocupados.Contains($"FAC-2026-{n:D3}")) n++;
            return $"FAC-2026-{n:D3}";
        }
    }
}
