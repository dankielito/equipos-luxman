using System;
using System.Collections.Generic;

namespace LuxmanErp.Parametros
{
    /// <summary>
    /// Constantes geométricas, catálogo de hojas comerciales de acero inoxidable,
    /// claves de materiales y consulta SQL base utilizados por CalculoTanqueService.
    /// </summary>
    public static class ParametrosCalculoTanque
    {
        // Catálogo de áreas útiles (m²) por medida comercial de lámina inoxidable
        public static readonly IReadOnlyDictionary<string, double> AreasHojasComerciales =
            new Dictionary<string, double>(StringComparer.OrdinalIgnoreCase)
            {
                ["1.22x2.44"] = 1.22 * 2.44, // 2.9768 m² (4' x 8')
                ["1.22x3.05"] = 1.22 * 3.05, // 3.7210 m² (4' x 10')
                ["1.52x3.05"] = 1.52 * 3.05  // 4.6360 m² (5' x 10')
            };

        public const string MedidaHojaPorDefecto = "1.22x2.44";
        public const double AreaHojaPorDefecto = 1.22 * 2.44;

        // Factores geométricos y de conversión volumétrica
        public const double FactorAlturaConoDiametro = 0.25;
        public const double CoeficienteVolumenToriesferico = 0.0847;
        public const double LitrosPorMetroCubico = 1000.0;

        // Tipos de fondo y modos de dimensionamiento
        public const string FondoPlano = "Plano";
        public const string FondoConico = "Cónico";
        public const string FondoToriesferico = "Toriesférico";
        public const string ModoPorCapacidad = "por_capacidad";
        public const string ModoPorMedidas = "por_medidas";

        // Claves y unidades por defecto en desglose de materiales e insumos
        public const string ClaveLaminaInoxidable = "lamina_inoxidable";
        public const string ClaveInsumoOtro = "otro";
        public const string UnidadPorDefecto = "pza";

        // Consulta SQL base de cálculos de tanques vinculados con el directorio de clientes
        public const string SelectColumnasCalculos = @"
            SELECT ct.id_calculo, ct.id_cliente, cl.nombre_cliente, ct.nombre_referencia,
                   ct.modo_calculo, ct.litros_deseados,
                   ct.radio_m, ct.longitud_m, ct.tipo_fondo,
                   ct.diametro_m, ct.volumen_cilindro_m3, ct.volumen_fondo_m3, ct.volumen_total_m3, ct.volumen_m3,
                   ct.litros_tanque, ct.perimetro_m, ct.area_lamina_m2,
                   ct.medida_hoja, ct.cantidad_hojas, ct.precio_hoja, ct.costo_total_lamina,
                   ct.materiales_json, ct.costo_total_materiales, ct.notas, ct.fecha_creacion,
                   ct.numero_folio, ct.eliminado
            FROM calculos_tanques ct
            LEFT JOIN clientes cl ON cl.id_cliente = ct.id_cliente";
    }
}
