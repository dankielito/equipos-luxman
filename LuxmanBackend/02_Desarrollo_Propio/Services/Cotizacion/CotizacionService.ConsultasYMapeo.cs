using System;
using System.Collections.Generic;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Migración de esquema, consultas de cotizaciones por ID/cliente y mapeo desde NpgsqlDataReader.
    /// </summary>
    public partial class CotizacionService
    {
        private static void AsegurarEsquema(NpgsqlConnection conexion)
        {
            using var migrar = new NpgsqlCommand(@"
                DO $$
                BEGIN
                    IF EXISTS (
                        SELECT 1 FROM information_schema.columns
                        WHERE table_name = 'cotizaciones' AND column_name = 'is_cotizacion_aprobada'
                    ) THEN
                        ALTER TABLE cotizaciones RENAME COLUMN is_cotizacion_aprobada TO cotizacion_aprobada;
                    END IF;
                END $$;

                ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS numero_folio INTEGER;
                ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS eliminado BOOLEAN DEFAULT FALSE;
                ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS radio_m NUMERIC(10,4) DEFAULT 0;
                ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS longitud_m NUMERIC(10,4) DEFAULT 0;
                ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS tipo_fondo VARCHAR(30) DEFAULT 'Plano';
                ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS diametro_m NUMERIC(10,4) DEFAULT 0;
                ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS volumen_m3 NUMERIC(12,4) DEFAULT 0;
                ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS perimetro_m NUMERIC(10,4) DEFAULT 0;
                ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS area_lamina_m2 NUMERIC(12,4) DEFAULT 0;

                UPDATE cotizaciones SET numero_folio = id_cotizacion WHERE numero_folio IS NULL OR numero_folio <= 0;
                UPDATE cotizaciones SET eliminado = FALSE WHERE eliminado IS NULL;", conexion);
            migrar.ExecuteNonQuery();
        }

        public (Cotizacion? cotizacion, string nombreCliente) ObtenerCotizacionPorId(int id_cotizacion)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarEsquema(conexion);

            const string consulta = @"
                SELECT c.id_cotizacion, c.id_cliente,
                       c.radio_m, c.longitud_m, c.tipo_fondo,
                       c.diametro_m, c.volumen_m3, c.litros_tanque, c.perimetro_m, c.area_lamina_m2,
                       c.tipo_acero, c.tiene_agitacion,
                       c.precio_base, c.precio_final, c.cotizacion_aprobada, c.fecha_creacion,
                       c.numero_folio, c.eliminado,
                       cl.nombre_cliente
                FROM cotizaciones c
                LEFT JOIN clientes cl ON cl.id_cliente = c.id_cliente
                WHERE c.id_cotizacion = @id_cotizacion;";

            using var comando = new NpgsqlCommand(consulta, conexion);
            comando.Parameters.AddWithValue("id_cotizacion", id_cotizacion);

            using var lector = comando.ExecuteReader();
            if (!lector.Read()) return (null, "");

            var encontrada = MapearCotizacion(lector);
            string cliente = lector.IsDBNull(18) ? ParametrosCotizaciones.ClientePublicoGeneral : lector.GetString(18);
            return (encontrada, cliente);
        }

        public List<Cotizacion> ObtenerCotizacionesPorCliente(int id_cliente)
        {
            var lista = new List<Cotizacion>();

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarEsquema(conexion);

            const string consulta = @"
                SELECT id_cotizacion, id_cliente,
                       radio_m, longitud_m, tipo_fondo,
                       diametro_m, volumen_m3, litros_tanque, perimetro_m, area_lamina_m2,
                       tipo_acero, tiene_agitacion,
                       precio_base, precio_final, cotizacion_aprobada, fecha_creacion,
                       numero_folio, eliminado
                FROM cotizaciones
                WHERE id_cliente = @id_cliente AND NOT COALESCE(eliminado, FALSE)
                ORDER BY numero_folio ASC, fecha_creacion DESC;";
            using var comando = new NpgsqlCommand(consulta, conexion);
            comando.Parameters.AddWithValue("id_cliente", id_cliente);

            using var lector = comando.ExecuteReader();
            while (lector.Read())
            {
                lista.Add(MapearCotizacion(lector));
            }

            return lista;
        }

        private static Cotizacion MapearCotizacion(NpgsqlDataReader lector)
        {
            int idCot = lector.GetInt32(0);
            int numFolio = lector.IsDBNull(16) ? idCot : lector.GetInt32(16);
            if (numFolio <= 0) numFolio = idCot;

            return new Cotizacion
            {
                IdCotizacion = idCot,
                NumeroFolio = numFolio,
                IdCliente = lector.IsDBNull(1) ? null : lector.GetInt32(1),
                RadioM = lector.IsDBNull(2) ? 0m : lector.GetDecimal(2),
                LongitudM = lector.IsDBNull(3) ? 0m : lector.GetDecimal(3),
                TipoFondo = lector.IsDBNull(4) ? ParametrosCotizaciones.FondoPlano : lector.GetString(4),
                DiametroM = lector.IsDBNull(5) ? 0m : lector.GetDecimal(5),
                VolumenM3 = lector.IsDBNull(6) ? 0m : lector.GetDecimal(6),
                LitrosTanque = lector.IsDBNull(7) ? 0m : lector.GetDecimal(7),
                PerimetroM = lector.IsDBNull(8) ? 0m : lector.GetDecimal(8),
                AreaLaminaM2 = lector.IsDBNull(9) ? 0m : lector.GetDecimal(9),
                TipoAcero = lector.IsDBNull(10) ? ParametrosCotizaciones.Acero304 : lector.GetString(10),
                TieneAgitacion = !lector.IsDBNull(11) && lector.GetBoolean(11),
                PrecioBase = lector.IsDBNull(12) ? 0m : lector.GetDecimal(12),
                PrecioFinal = lector.IsDBNull(13) ? 0m : lector.GetDecimal(13),
                CotizacionAprobada = !lector.IsDBNull(14) && lector.GetBoolean(14),
                FechaCreacion = lector.IsDBNull(15) ? DateTime.Now : lector.GetDateTime(15),
                Eliminado = !lector.IsDBNull(17) && lector.GetBoolean(17)
            };
        }
    }
}
