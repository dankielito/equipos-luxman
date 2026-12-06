using System;
using System.Collections.Generic;
using System.Text.Json;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Migración automática de la tabla calculos_tanques y mapeo de resultados desde PostgreSQL.
    /// </summary>
    public partial class CalculoTanqueService
    {
        // migracion automatica segura en caliente para bases existentes en el VPS
        private static void AsegurarTabla(NpgsqlConnection conexion)
        {
            ClienteService.AsegurarTablaYSemilla(conexion);

            using var comando = new NpgsqlCommand(@"
                CREATE TABLE IF NOT EXISTS calculos_tanques (
                    id_calculo             SERIAL PRIMARY KEY,
                    numero_folio           INTEGER NOT NULL DEFAULT 1,
                    id_cliente             INTEGER REFERENCES clientes(id_cliente),
                    nombre_referencia      VARCHAR(150),
                    modo_calculo           VARCHAR(30) NOT NULL DEFAULT 'por_medidas',
                    litros_deseados        NUMERIC(14,2) NOT NULL DEFAULT 0,
                    radio_m                NUMERIC(10,4) NOT NULL,
                    longitud_m             NUMERIC(10,4) NOT NULL,
                    tipo_fondo             VARCHAR(30) NOT NULL DEFAULT 'Plano',
                    diametro_m             NUMERIC(10,4) NOT NULL,
                    volumen_cilindro_m3    NUMERIC(12,4) NOT NULL DEFAULT 0,
                    volumen_fondo_m3       NUMERIC(12,4) NOT NULL DEFAULT 0,
                    volumen_total_m3       NUMERIC(12,4) NOT NULL DEFAULT 0,
                    volumen_m3             NUMERIC(12,4) NOT NULL DEFAULT 0,
                    litros_tanque          NUMERIC(14,2) NOT NULL,
                    perimetro_m            NUMERIC(10,4) NOT NULL,
                    area_lamina_m2         NUMERIC(12,4) NOT NULL,
                    medida_hoja            VARCHAR(20) NOT NULL DEFAULT '1.22x2.44',
                    cantidad_hojas         INTEGER NOT NULL DEFAULT 1,
                    precio_hoja            NUMERIC(12,2) NOT NULL DEFAULT 0,
                    costo_total_lamina     NUMERIC(14,2) NOT NULL DEFAULT 0,
                    materiales_json        JSONB NOT NULL DEFAULT '[]'::jsonb,
                    costo_total_materiales NUMERIC(14,2) NOT NULL DEFAULT 0,
                    notas                  TEXT,
                    eliminado              BOOLEAN NOT NULL DEFAULT FALSE,
                    fecha_creacion         TIMESTAMP DEFAULT NOW()
                );

                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS numero_folio INTEGER;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS id_cliente INTEGER REFERENCES clientes(id_cliente);
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS nombre_referencia VARCHAR(150);
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS modo_calculo VARCHAR(30) DEFAULT 'por_medidas';
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS litros_deseados NUMERIC(14,2) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS radio_m NUMERIC(10,4) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS longitud_m NUMERIC(10,4) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS tipo_fondo VARCHAR(30) DEFAULT 'Plano';
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS diametro_m NUMERIC(10,4) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS volumen_cilindro_m3 NUMERIC(12,4) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS volumen_fondo_m3 NUMERIC(12,4) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS volumen_total_m3 NUMERIC(12,4) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS volumen_m3 NUMERIC(12,4) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS litros_tanque NUMERIC(14,2) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS perimetro_m NUMERIC(10,4) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS area_lamina_m2 NUMERIC(12,4) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS medida_hoja VARCHAR(20) DEFAULT '1.22x2.44';
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS cantidad_hojas INTEGER DEFAULT 1;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS precio_hoja NUMERIC(12,2) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS costo_total_lamina NUMERIC(14,2) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS materiales_json JSONB DEFAULT '[]'::jsonb;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS costo_total_materiales NUMERIC(14,2) DEFAULT 0;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS notas TEXT;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS eliminado BOOLEAN DEFAULT FALSE;
                ALTER TABLE calculos_tanques ADD COLUMN IF NOT EXISTS fecha_creacion TIMESTAMP DEFAULT NOW();

                UPDATE calculos_tanques SET numero_folio = id_calculo WHERE numero_folio IS NULL OR numero_folio <= 0;
                UPDATE calculos_tanques SET eliminado = FALSE WHERE eliminado IS NULL;", conexion);
            comando.ExecuteNonQuery();
        }

        private static CalculoTanque Mapear(NpgsqlDataReader lector)
        {
            int idCalculo = lector.GetInt32(0);
            decimal volCilindro = lector.IsDBNull(10) ? 0m : lector.GetDecimal(10);
            decimal volFondo = lector.IsDBNull(11) ? 0m : lector.GetDecimal(11);
            decimal volTotal = lector.IsDBNull(12) ? 0m : lector.GetDecimal(12);
            decimal volLegacy = lector.IsDBNull(13) ? 0m : lector.GetDecimal(13);

            if (volTotal <= 0m && volLegacy > 0m)
            {
                volTotal = volLegacy;
                if (volCilindro <= 0m) volCilindro = volLegacy;
            }

            var materiales = new List<MaterialCalculoItem>();
            if (!lector.IsDBNull(21))
            {
                try
                {
                    string crudo = lector.GetString(21);
                    if (!string.IsNullOrWhiteSpace(crudo))
                    {
                        materiales = JsonSerializer.Deserialize<List<MaterialCalculoItem>>(crudo) ?? new();
                    }
                }
                catch
                {
                    materiales = new();
                }
            }

            decimal costoLamina = lector.IsDBNull(20) ? 0m : lector.GetDecimal(20);
            decimal costoTotalMat = lector.IsDBNull(22) ? 0m : lector.GetDecimal(22);
            if (costoTotalMat <= 0m && materiales.Count == 0 && costoLamina > 0m)
            {
                costoTotalMat = costoLamina;
            }

            int numeroFolio = lector.IsDBNull(25) ? idCalculo : lector.GetInt32(25);
            if (numeroFolio <= 0) numeroFolio = idCalculo;

            return new CalculoTanque
            {
                IdCalculo = idCalculo,
                NumeroFolio = numeroFolio,
                IdCliente = lector.IsDBNull(1) ? null : lector.GetInt32(1),
                NombreCliente = lector.IsDBNull(2) ? null : lector.GetString(2),
                NombreReferencia = lector.IsDBNull(3) ? null : lector.GetString(3),
                ModoCalculo = lector.IsDBNull(4) ? ParametrosCalculoTanque.ModoPorMedidas : lector.GetString(4),
                LitrosDeseados = lector.IsDBNull(5) ? 0m : lector.GetDecimal(5),
                RadioM = lector.IsDBNull(6) ? 0m : lector.GetDecimal(6),
                LongitudM = lector.IsDBNull(7) ? 0m : lector.GetDecimal(7),
                TipoFondo = lector.IsDBNull(8) ? ParametrosCalculoTanque.FondoPlano : lector.GetString(8),
                DiametroM = lector.IsDBNull(9) ? 0m : lector.GetDecimal(9),
                VolumenCilindroM3 = volCilindro,
                VolumenFondoM3 = volFondo,
                VolumenTotalM3 = volTotal,
                VolumenM3 = volTotal,
                LitrosTanque = lector.IsDBNull(14) ? 0m : lector.GetDecimal(14),
                PerimetroM = lector.IsDBNull(15) ? 0m : lector.GetDecimal(15),
                AreaLaminaM2 = lector.IsDBNull(16) ? 0m : lector.GetDecimal(16),
                MedidaHoja = lector.IsDBNull(17) ? ParametrosCalculoTanque.MedidaHojaPorDefecto : lector.GetString(17),
                CantidadHojas = lector.IsDBNull(18) ? 1 : lector.GetInt32(18),
                PrecioHoja = lector.IsDBNull(19) ? 0m : lector.GetDecimal(19),
                CostoTotalLamina = costoLamina,
                MaterialesJson = materiales,
                CostoTotalMateriales = costoTotalMat,
                Notas = lector.IsDBNull(23) ? null : lector.GetString(23),
                FechaCreacion = lector.IsDBNull(24) ? DateTime.Now : lector.GetDateTime(24),
                Eliminado = !lector.IsDBNull(26) && lector.GetBoolean(26)
            };
        }
    }
}
