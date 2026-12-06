using System;
using System.Globalization;
using Microsoft.Extensions.Configuration;
using Npgsql;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Servicio de indicadores ejecutivos en tiempo real (/api/dashboard).
    /// Orquesta KPIs globales, métricas por sector, embudo de taller y próximas entregas.
    /// </summary>
    public partial class DashboardService
    {
        private readonly string cadenaConexion;

        public DashboardService(IConfiguration configuracion)
        {
            cadenaConexion = configuracion.GetConnectionString("DefaultConnection")
                ?? configuracion.GetConnectionString("LuxmanDb")
                ?? throw new InvalidOperationException("No se encontro la cadena de conexion en el appsettings.");
        }

        public DashboardMetricasDTO ObtenerMetricas(string? fechaLimiteTexto)
        {
            DateTime? fechaLimite = null;
            string? fechaLimiteNormalizada = null;

            if (!string.IsNullOrWhiteSpace(fechaLimiteTexto))
            {
                if (DateTime.TryParseExact(
                        fechaLimiteTexto.Trim(),
                        "yyyy-MM-dd",
                        CultureInfo.InvariantCulture,
                        DateTimeStyles.None,
                        out DateTime parseada) ||
                    DateTime.TryParse(fechaLimiteTexto.Trim(), out parseada))
                {
                    fechaLimite = parseada.Date;
                    fechaLimiteNormalizada = fechaLimite.Value.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
                }
            }

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            ProyectoVentaService.AsegurarTabla(conexion);

            var resultado = new DashboardMetricasDTO
            {
                FechaLimiteAplicada = fechaLimiteNormalizada
            };

            CargarKpisGlobales(conexion, resultado);
            CargarDesglosePorSector(conexion, resultado);
            CargarEmbudoEtapas(conexion, resultado);
            CargarProximasEntregas(conexion, fechaLimite, resultado);

            return resultado;
        }

        private static void CargarKpisGlobales(NpgsqlConnection conexion, DashboardMetricasDTO resultado)
        {
            using (var cmdTotales = new NpgsqlCommand(@"
                SELECT
                    COUNT(*),
                    COUNT(*) FILTER (WHERE estado_venta = 'APROBADO'),
                    COUNT(*) FILTER (WHERE estado_venta = 'RECHAZADO'),
                    COUNT(*) FILTER (WHERE estado_venta = 'COTIZADO'),
                    COUNT(*) FILTER (WHERE estado_venta = 'APROBADO' AND etapa_fabricacion <> 'Entregado'),
                    COALESCE(SUM(monto_cotizado), 0),
                    COALESCE(SUM(monto_cotizado) FILTER (WHERE estado_venta = 'APROBADO'), 0),
                    COALESCE(SUM(monto_anticipo) FILTER (WHERE estado_venta = 'APROBADO'), 0)
                FROM proyectos_venta
                WHERE NOT COALESCE(eliminado, FALSE);", conexion))
            {
                using var lector = cmdTotales.ExecuteReader();
                if (lector.Read())
                {
                    resultado.TotalCotizaciones = lector.GetInt32(0);
                    resultado.TotalAprobadas = lector.GetInt32(1);
                    resultado.TotalRechazadas = lector.GetInt32(2);
                    resultado.TotalPendientes = lector.GetInt32(3);
                    resultado.ProyectosActivosTaller = lector.GetInt32(4);
                    resultado.MontoTotalCotizado = Math.Round(lector.GetDecimal(5), 2);
                    resultado.MontoTotalVendido = Math.Round(lector.GetDecimal(6), 2);
                    resultado.MontoTotalAnticipos = Math.Round(lector.GetDecimal(7), 2);
                }
            }

            resultado.TasaCierrePorcentaje = resultado.TotalCotizaciones > 0
                ? Math.Round((decimal)resultado.TotalAprobadas * 100m / resultado.TotalCotizaciones, 1)
                : 0m;

            using var cmdExtras = new NpgsqlCommand(@"
                SELECT
                    (SELECT COUNT(*) FROM solicitudes_contacto WHERE NOT COALESCE(atendida, FALSE) AND NOT COALESCE(eliminada, FALSE)),
                    (SELECT COUNT(*) FROM clientes WHERE NOT COALESCE(eliminado, FALSE));", conexion);
            using var lectorExtra = cmdExtras.ExecuteReader();
            if (lectorExtra.Read())
            {
                resultado.SolicitudesPendientes = lectorExtra.GetInt32(0);
                resultado.TotalClientes = lectorExtra.GetInt32(1);
            }
        }
    }
}
