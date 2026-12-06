namespace LuxmanErp.Parametros
{
    /// <summary>
    /// Etapas del embudo de planta, sectores reportados y umbrales de semáforo de entregas
    /// utilizados por DashboardService.
    /// </summary>
    public static class ParametrosDashboard
    {
        // Las 5 etapas operativas de fabricación reportadas en el embudo ejecutivo
        public static readonly string[] CincoEtapasFabricacion =
        {
            "Aprobado / Anticipo Recibido",
            "En Fabricación (Corte y Rolado)",
            "Soldadura y Pulido Sanitario",
            "Listo para Entrega",
            "Entregado"
        };

        // Sectores industriales principales desglosados en las gráficas del dashboard
        public static readonly string[] SectoresDashboard =
        {
            "Agroalimentaria",
            "Farmacéutica",
            "Cosmética",
            "Química",
            "Otro"
        };

        // Valores predeterminados y umbrales de alertas de entregas próximas
        public const string EtapaInicialAprobada = "Aprobado / Anticipo Recibido";
        public const string SectorPorDefecto = "Otro";
        public const int DiasUmbralEntregaProxima = 7;

        // Claves de nivel de alerta para fechas compromiso de entrega
        public const string AlertaSinFecha = "sin_fecha";
        public const string AlertaVencida = "vencida";
        public const string AlertaProxima = "proxima";
        public const string AlertaEnTiempo = "en_tiempo";
    }
}
