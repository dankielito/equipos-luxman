using System;
using System.Globalization;
using System.Linq;
using Npgsql;
using NpgsqlTypes;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Consultas analíticas por sector industrial, embudo de las 5 etapas de fabricación
    /// y calendario de próximas entregas comprometidas.
    /// </summary>
    public partial class DashboardService
    {
        private static void CargarDesglosePorSector(NpgsqlConnection conexion, DashboardMetricasDTO resultado)
        {
            var mapaSectores = ParametrosDashboard.SectoresDashboard.ToDictionary(
                sec => sec,
                sec => new SectorMetricaDTO { Sector = sec },
                StringComparer.OrdinalIgnoreCase);

            using (var cmdSectores = new NpgsqlCommand(@"
                SELECT
                    COALESCE(NULLIF(TRIM(sector), ''), 'Otro') AS sector_norm,
                    COUNT(*),
                    COUNT(*) FILTER (WHERE estado_venta = 'APROBADO'),
                    COALESCE(SUM(monto_cotizado), 0),
                    COALESCE(SUM(monto_cotizado) FILTER (WHERE estado_venta = 'APROBADO'), 0)
                FROM proyectos_venta
                WHERE NOT COALESCE(eliminado, FALSE)
                GROUP BY sector_norm;", conexion))
            {
                using var lectorSec = cmdSectores.ExecuteReader();
                while (lectorSec.Read())
                {
                    string nombreSec = ClienteService.NormalizarSector(lectorSec.GetString(0));
                    if (!mapaSectores.TryGetValue(nombreSec, out var itemSec))
                        continue;

                    itemSec.CantidadProyectos += lectorSec.GetInt32(1);
                    itemSec.CantidadAprobados += lectorSec.GetInt32(2);
                    itemSec.MontoCotizado = Math.Round(itemSec.MontoCotizado + lectorSec.GetDecimal(3), 2);
                    itemSec.MontoVendido = Math.Round(itemSec.MontoVendido + lectorSec.GetDecimal(4), 2);
                }
            }

            resultado.ProyectosPorSector = ParametrosDashboard.SectoresDashboard
                .Select(s => mapaSectores[s])
                .ToList();
        }

        private static void CargarEmbudoEtapas(NpgsqlConnection conexion, DashboardMetricasDTO resultado)
        {
            var conteoEtapas = ParametrosDashboard.CincoEtapasFabricacion.ToDictionary(
                e => e,
                _ => 0,
                StringComparer.OrdinalIgnoreCase);

            using (var cmdEtapas = new NpgsqlCommand(@"
                SELECT etapa_fabricacion, COUNT(*)
                FROM proyectos_venta
                WHERE NOT COALESCE(eliminado, FALSE)
                  AND estado_venta = 'APROBADO'
                GROUP BY etapa_fabricacion;", conexion))
            {
                using var lectorEtapa = cmdEtapas.ExecuteReader();
                while (lectorEtapa.Read())
                {
                    string etapaNombre = lectorEtapa.IsDBNull(0) ? "" : lectorEtapa.GetString(0);
                    if (conteoEtapas.ContainsKey(etapaNombre))
                    {
                        conteoEtapas[etapaNombre] += lectorEtapa.GetInt32(1);
                    }
                    else
                    {
                        conteoEtapas[ParametrosDashboard.EtapaInicialAprobada] += lectorEtapa.GetInt32(1);
                    }
                }
            }

            for (int i = 0; i < ParametrosDashboard.CincoEtapasFabricacion.Length; i++)
            {
                string nombreEtapa = ParametrosDashboard.CincoEtapasFabricacion[i];
                resultado.ProyectosPorEtapa.Add(new EtapaMetricaDTO
                {
                    OrdenPaso = i + 1,
                    EtapaFabricacion = nombreEtapa,
                    CantidadProyectos = conteoEtapas[nombreEtapa]
                });
            }
        }

        private static void CargarProximasEntregas(
            NpgsqlConnection conexion,
            DateTime? fechaLimite,
            DashboardMetricasDTO resultado)
        {
            DateTime hoyMexico = MemebretePdfService.AhoraMexico().Date;

            string sqlEntregas = @"
                SELECT pv.id_proyecto, pv.numero_folio, pv.nombre_proyecto,
                       COALESCE(cl.nombre_cliente, pv.razon_social_facturacion, 'Sin cliente asignado') AS cliente_mostrar,
                       pv.sector, pv.etapa_fabricacion, pv.fecha_compromiso_entrega, pv.fecha_creacion
                FROM proyectos_venta pv
                LEFT JOIN clientes cl ON cl.id_cliente = pv.id_cliente
                WHERE NOT COALESCE(pv.eliminado, FALSE)
                  AND pv.estado_venta = 'APROBADO'
                  AND pv.etapa_fabricacion <> 'Entregado'"
                + (fechaLimite.HasValue
                    ? " AND pv.fecha_compromiso_entrega IS NOT NULL AND pv.fecha_compromiso_entrega <= @fecha_limite"
                    : "")
                + " ORDER BY pv.fecha_compromiso_entrega ASC NULLS LAST, pv.numero_folio ASC;";

            using var cmdEntregas = new NpgsqlCommand(sqlEntregas, conexion);
            if (fechaLimite.HasValue)
            {
                var pLimite = cmdEntregas.Parameters.AddWithValue("fecha_limite", fechaLimite.Value);
                pLimite.NpgsqlDbType = NpgsqlDbType.Date;
            }

            using var lectorEnt = cmdEntregas.ExecuteReader();
            while (lectorEnt.Read())
            {
                int idProy = lectorEnt.GetInt32(0);
                int numFolio = lectorEnt.IsDBNull(1) ? idProy : lectorEnt.GetInt32(1);
                string nombreProy = lectorEnt.GetString(2);
                string clienteNombre = lectorEnt.GetString(3);
                string sector = lectorEnt.IsDBNull(4) ? ParametrosDashboard.SectorPorDefecto : lectorEnt.GetString(4);
                string etapa = lectorEnt.IsDBNull(5) ? ParametrosDashboard.EtapaInicialAprobada : lectorEnt.GetString(5);
                DateTime? fechaComp = lectorEnt.IsDBNull(6) ? null : lectorEnt.GetDateTime(6).Date;
                DateTime fechaCreacion = lectorEnt.IsDBNull(7) ? hoyMexico : lectorEnt.GetDateTime(7);

                int? diasRestantes = null;
                string nivelAlerta = ParametrosDashboard.AlertaSinFecha;
                if (fechaComp.HasValue)
                {
                    int dias = (fechaComp.Value - hoyMexico).Days;
                    diasRestantes = dias;
                    if (dias < 0)
                        nivelAlerta = ParametrosDashboard.AlertaVencida;
                    else if (dias <= ParametrosDashboard.DiasUmbralEntregaProxima)
                        nivelAlerta = ParametrosDashboard.AlertaProxima;
                    else
                        nivelAlerta = ParametrosDashboard.AlertaEnTiempo;
                }

                resultado.ProximasEntregas.Add(new ProximaEntregaDTO
                {
                    IdProyecto = idProy,
                    CodigoFolio = ProyectoVentaService.FormatearCodigoFolio(numFolio, fechaCreacion),
                    NombreProyecto = nombreProy,
                    NombreCliente = clienteNombre,
                    Sector = sector,
                    EtapaFabricacion = etapa,
                    FechaCompromisoEntrega = fechaComp?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                    DiasRestantes = diasRestantes,
                    NivelAlerta = nivelAlerta
                });
            }
        }
    }
}
