using System;
using System.Collections.Generic;

namespace LuxmanErp.Parametros
{
    /// <summary>
    /// Catálogos de fondos geométricos, grados de acero inoxidable y valores por defecto
    /// utilizados por CotizacionService.
    /// </summary>
    public static class ParametrosCotizaciones
    {
        // Catálogo oficial de tipos de fondo permitidos en tanques cilíndricos
        public const string FondoPlano = "Plano";
        public const string FondoConico = "Cónico";
        public const string FondoToriesferico = "Toriesférico";

        public static readonly HashSet<string> FondosValidos = new(StringComparer.Ordinal)
        {
            FondoPlano,
            FondoConico,
            FondoToriesferico
        };

        // Grados comerciales de acero inoxidable admitidos
        public const string Acero304 = "304";
        public const string Acero316 = "316";

        // Conversión volumétrica y etiqueta para cotizaciones sin cliente asignado
        public const double LitrosPorMetroCubico = 1000.0;
        public const string ClientePublicoGeneral = "Público en general";
    }
}
