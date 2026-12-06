using System;
using System.Collections.Generic;
using Microsoft.Extensions.Configuration;
using Npgsql;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Servicio de actas de entrega logística con firma digital y transición automática
    /// del proyecto a etapa Entregado. Contiene constructor, esquema y folios ACT-YYYY-NNN.
    /// </summary>
    public partial class ActaEntregaService
    {
        private readonly string cadenaConexion;

        public ActaEntregaService(IConfiguration configuracion)
        {
            cadenaConexion = configuracion.GetConnectionString("DefaultConnection")
                ?? configuracion.GetConnectionString("LuxmanDb")
                ?? throw new InvalidOperationException("No se encontro la cadena de conexion en el appsettings.");
        }

        public static string FormatearCodigoActa(int numeroFolio, DateTime fechaEntrega)
        {
            int anio = fechaEntrega == default ? ParametrosActasEntrega.AnioFolioPorDefecto : fechaEntrega.Year;
            return $"{ParametrosActasEntrega.PrefijoFolioActa}{anio}-{Math.Max(1, numeroFolio):D3}";
        }

        public void AsegurarEsquemaInicial()
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);
        }

        public static void AsegurarTabla(NpgsqlConnection conexion)
        {
            ProyectoVentaService.AsegurarTabla(conexion);

            using var cmd = new NpgsqlCommand(@"
                CREATE TABLE IF NOT EXISTS actas_entrega (
                    id_acta           SERIAL PRIMARY KEY,
                    numero_folio      INTEGER NOT NULL DEFAULT 1,
                    id_proyecto       INTEGER REFERENCES proyectos_venta(id_proyecto) ON DELETE SET NULL,
                    nombre_receptor   VARCHAR(150) NOT NULL,
                    puesto_receptor   VARCHAR(120),
                    observaciones     TEXT,
                    firma_base64      TEXT NOT NULL,
                    fecha_entrega     TIMESTAMP DEFAULT NOW(),
                    eliminado         BOOLEAN NOT NULL DEFAULT FALSE,
                    eliminada         BOOLEAN NOT NULL DEFAULT FALSE,
                    fecha_eliminacion TIMESTAMPTZ
                );

                ALTER TABLE actas_entrega ADD COLUMN IF NOT EXISTS numero_folio INTEGER DEFAULT 1;
                ALTER TABLE actas_entrega ADD COLUMN IF NOT EXISTS id_proyecto INTEGER;
                ALTER TABLE actas_entrega ADD COLUMN IF NOT EXISTS nombre_receptor VARCHAR(150) DEFAULT '';
                ALTER TABLE actas_entrega ADD COLUMN IF NOT EXISTS puesto_receptor VARCHAR(120);
                ALTER TABLE actas_entrega ADD COLUMN IF NOT EXISTS observaciones TEXT;
                ALTER TABLE actas_entrega ADD COLUMN IF NOT EXISTS firma_base64 TEXT DEFAULT '';
                ALTER TABLE actas_entrega ADD COLUMN IF NOT EXISTS fecha_entrega TIMESTAMP DEFAULT NOW();
                ALTER TABLE actas_entrega ADD COLUMN IF NOT EXISTS eliminado BOOLEAN DEFAULT FALSE;
                ALTER TABLE actas_entrega ADD COLUMN IF NOT EXISTS eliminada BOOLEAN NOT NULL DEFAULT FALSE;
                ALTER TABLE actas_entrega ADD COLUMN IF NOT EXISTS fecha_eliminacion TIMESTAMPTZ;

                UPDATE actas_entrega SET numero_folio = id_acta WHERE numero_folio IS NULL OR numero_folio <= 0;
                UPDATE actas_entrega SET eliminado = FALSE WHERE eliminado IS NULL;
                UPDATE actas_entrega
                SET eliminada = COALESCE(eliminado, FALSE)
                WHERE eliminada IS DISTINCT FROM COALESCE(eliminado, FALSE);

                -- sincroniza en proyectos_venta las actas existentes y los proyectos historicos en etapa Entregado
                UPDATE proyectos_venta pv
                SET acta_entrega_generada = TRUE,
                    fecha_acta_entrega = COALESCE(pv.fecha_acta_entrega, ae.fecha_entrega),
                    nombre_receptor_acta = COALESCE(NULLIF(TRIM(pv.nombre_receptor_acta), ''), ae.nombre_receptor)
                FROM (
                    SELECT DISTINCT ON (id_proyecto) id_proyecto, fecha_entrega, nombre_receptor
                    FROM actas_entrega
                    WHERE NOT COALESCE(eliminada, eliminado, FALSE) AND id_proyecto IS NOT NULL
                    ORDER BY id_proyecto, id_acta DESC
                ) ae
                WHERE pv.id_proyecto = ae.id_proyecto;

                UPDATE proyectos_venta
                SET acta_entrega_generada = TRUE
                WHERE etapa_fabricacion = 'Entregado'
                  AND NOT COALESCE(acta_entrega_generada, FALSE);", conexion);
            cmd.ExecuteNonQuery();
        }

        private static int ObtenerMenorFolioDisponible(NpgsqlConnection conexion, NpgsqlTransaction? transaccion = null)
        {
            var ocupados = new List<int>();
            using var cmd = new NpgsqlCommand(@"
                SELECT DISTINCT numero_folio
                FROM actas_entrega
                WHERE NOT COALESCE(eliminada, eliminado, FALSE) AND numero_folio > 0
                ORDER BY numero_folio ASC;", conexion, transaccion);
            using var lector = cmd.ExecuteReader();
            while (lector.Read())
            {
                ocupados.Add(lector.GetInt32(0));
            }
            return CalculoTanqueService.CalcularMenorEnteroDisponible(ocupados);
        }
    }
}
