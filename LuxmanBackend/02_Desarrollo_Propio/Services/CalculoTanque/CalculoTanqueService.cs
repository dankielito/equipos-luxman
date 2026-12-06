using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.Extensions.Configuration;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Servicio de ingeniería para cálculos geométricos de tanques inoxidables,
    /// cuantificación de lámina/insumos y reutilización ordenada de folios.
    /// </summary>
    public partial class CalculoTanqueService
    {
        private readonly string cadenaConexion;

        public static readonly IReadOnlyDictionary<string, double> AreasHojasComerciales =
            ParametrosCalculoTanque.AreasHojasComerciales;

        public CalculoTanqueService(IConfiguration configuracion)
        {
            cadenaConexion = configuracion.GetConnectionString("DefaultConnection")
                ?? configuracion.GetConnectionString("LuxmanDb")
                ?? throw new InvalidOperationException("No se encontro la cadena de conexion en el appsettings.");
        }

        public static string? NormalizarTipoFondo(string? tipoFondo) =>
            CotizacionService.NormalizarTipoFondo(tipoFondo);

        public static string? NormalizarMedidaHoja(string? medidaHoja)
        {
            if (string.IsNullOrWhiteSpace(medidaHoja)) return null;
            string limpia = medidaHoja.Trim().ToLowerInvariant().Replace("×", "x").Replace(" ", "");
            return AreasHojasComerciales.ContainsKey(limpia) ? limpia : null;
        }

        public static double ObtenerAreaHoja(string medidaHoja)
        {
            string? normalizada = NormalizarMedidaHoja(medidaHoja);
            return normalizada != null && AreasHojasComerciales.TryGetValue(normalizada, out double area)
                ? area
                : ParametrosCalculoTanque.AreaHojaPorDefecto;
        }

        public static double CalcularVolumenFondoM3(string tipoFondo, double radio, double diametro)
        {
            if (tipoFondo == ParametrosCalculoTanque.FondoConico)
            {
                double alturaCono = ParametrosCalculoTanque.FactorAlturaConoDiametro * diametro;
                return (1.0 / 3.0) * Math.PI * radio * radio * alturaCono;
            }

            if (tipoFondo == ParametrosCalculoTanque.FondoToriesferico)
            {
                return ParametrosCalculoTanque.CoeficienteVolumenToriesferico * Math.Pow(diametro, 3);
            }

            return 0.0;
        }

        // encuentra el menor entero positivo (>= 1) que no este ocupado entre una lista ordenada de folios activos
        public static int CalcularMenorEnteroDisponible(IEnumerable<int> foliosOcupados)
        {
            int candidato = 1;
            foreach (int folio in foliosOcupados.Where(f => f > 0).Distinct().OrderBy(f => f))
            {
                if (folio == candidato)
                    candidato++;
                else if (folio > candidato)
                    break;
            }
            return candidato;
        }

        private static int ObtenerMenorFolioDisponible(NpgsqlConnection conexion)
        {
            var ocupados = new List<int>();
            using var comando = new NpgsqlCommand(@"
                SELECT DISTINCT numero_folio
                FROM calculos_tanques
                WHERE NOT COALESCE(eliminado, FALSE) AND numero_folio > 0
                ORDER BY numero_folio ASC;", conexion);

            using var lector = comando.ExecuteReader();
            while (lector.Read())
            {
                ocupados.Add(lector.GetInt32(0));
            }
            return CalcularMenorEnteroDisponible(ocupados);
        }

        private static List<MaterialCalculoItem> LimpiarMateriales(
            IEnumerable<MaterialCalculoItem>? items,
            int cantidadHojas)
        {
            var materialesLimpios = new List<MaterialCalculoItem>();
            foreach (var item in items ?? Enumerable.Empty<MaterialCalculoItem>())
            {
                if (string.IsNullOrWhiteSpace(item.Concepto)) continue;
                decimal cant = item.Clave == ParametrosCalculoTanque.ClaveLaminaInoxidable
                    ? cantidadHojas
                    : Math.Max(0m, Math.Round(item.Cantidad, 2));
                if (cant <= 0) continue;

                decimal unitario = Math.Max(0m, Math.Round(item.PrecioUnitario, 2));
                decimal subtotal = Math.Round(cant * unitario, 2);

                materialesLimpios.Add(new MaterialCalculoItem
                {
                    Clave = string.IsNullOrWhiteSpace(item.Clave) ? ParametrosCalculoTanque.ClaveInsumoOtro : item.Clave.Trim(),
                    Concepto = item.Concepto.Trim(),
                    Unidad = string.IsNullOrWhiteSpace(item.Unidad) ? ParametrosCalculoTanque.UnidadPorDefecto : item.Unidad.Trim(),
                    Cantidad = cant,
                    PrecioUnitario = unitario,
                    Subtotal = subtotal
                });
            }
            return materialesLimpios;
        }
    }
}
