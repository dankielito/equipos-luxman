using System;
using System.Globalization;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Consulta pública de rastreo de pedido por folio LUX-YYYY-NNN sobre proyectos_venta y solicitudes_contacto.
    /// </summary>
    public partial class ProyectoVentaService
    {
        public SeguimientoPublicoProyectoDTO? ObtenerSeguimientoPublico(string? folioTexto)
        {
            if (string.IsNullOrEmpty(folioTexto) ||
                folioTexto.Length != ParametrosProyectoVenta.LongitudFolioEstricto ||
                !ParametrosProyectoVenta.RegexFolioEstricto.IsMatch(folioTexto))
            {
                throw new ArgumentException("Formato de folio inválido");
            }

            string folioNormalizado = folioTexto.ToUpperInvariant();
            int anioBuscado = int.Parse(folioNormalizado.Substring(4, 4), CultureInfo.InvariantCulture);
            int numeroBuscado = int.Parse(folioNormalizado.Substring(9, 3), CultureInfo.InvariantCulture);

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            // 1. Buscar primero en proyectos_venta usando exclusivamente parametros de Npgsql (@folio, @numero_folio, @anio)
            const string sqlProyecto = @"
                SELECT numero_folio, folio, nombre_proyecto, estado_venta, etapa_fabricacion, fecha_compromiso_entrega, fecha_creacion
                FROM proyectos_venta
                WHERE NOT COALESCE(eliminado, FALSE)
                  AND (
                      UPPER(TRIM(COALESCE(folio, ''))) = @folio
                      OR (numero_folio = @numero_folio AND EXTRACT(YEAR FROM fecha_creacion) = @anio)
                  )
                ORDER BY CASE WHEN estado_venta = 'APROBADO' THEN 0 ELSE 1 END, fecha_creacion DESC
                LIMIT 1;";

            using (var cmdProy = new NpgsqlCommand(sqlProyecto, conexion))
            {
                cmdProy.Parameters.AddWithValue("folio", folioNormalizado);
                cmdProy.Parameters.AddWithValue("numero_folio", numeroBuscado);
                cmdProy.Parameters.AddWithValue("anio", anioBuscado);

                using var lectorProy = cmdProy.ExecuteReader();
                if (lectorProy.Read())
                {
                    int numFolio = lectorProy.GetInt32(0);
                    string? folioGuardado = lectorProy.IsDBNull(1) ? null : lectorProy.GetString(1).Trim();
                    string nombreProy = lectorProy.GetString(2);
                    string estadoVenta = lectorProy.IsDBNull(3) ? "APROBADO" : lectorProy.GetString(3).Trim().ToUpperInvariant();
                    string etapa = lectorProy.IsDBNull(4) ? "Aprobado / Anticipo Recibido" : lectorProy.GetString(4).Trim();
                    string? fechaCompromiso = lectorProy.IsDBNull(5)
                        ? null
                        : lectorProy.GetDateTime(5).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
                    DateTime fechaCreacion = lectorProy.IsDBNull(6) ? DateTime.Now : lectorProy.GetDateTime(6);

                    string folioMostrar = !string.IsNullOrWhiteSpace(folioGuardado)
                        ? folioGuardado.ToUpperInvariant()
                        : FormatearCodigoFolio(numFolio, fechaCreacion);

                    if (estadoVenta == "RECHAZADO")
                    {
                        return new SeguimientoPublicoProyectoDTO
                        {
                            Folio = folioMostrar,
                            NombreProyecto = nombreProy,
                            EstadoSeguimiento = "RECHAZADA",
                            EtapaFabricacion = "RECHAZADA",
                            FechaCompromisoEntrega = null
                        };
                    }

                    if (estadoVenta == "COTIZADO")
                    {
                        return new SeguimientoPublicoProyectoDTO
                        {
                            Folio = folioMostrar,
                            NombreProyecto = nombreProy,
                            EstadoSeguimiento = "PENDIENTE",
                            EtapaFabricacion = "PENDIENTE",
                            FechaCompromisoEntrega = null
                        };
                    }

                    string etapaAprobada = string.IsNullOrWhiteSpace(etapa) || string.Equals(etapa, "Cotizado", StringComparison.OrdinalIgnoreCase)
                        ? "Aprobado / Anticipo Recibido"
                        : etapa;

                    return new SeguimientoPublicoProyectoDTO
                    {
                        Folio = folioMostrar,
                        NombreProyecto = nombreProy,
                        EstadoSeguimiento = "APROBADO",
                        EtapaFabricacion = etapaAprobada,
                        FechaCompromisoEntrega = fechaCompromiso
                    };
                }
            }

            // 2. Si no esta en proyectos_venta, buscar en solicitudes_contacto usando exclusivamente @folio
            const string sqlSolicitud = @"
                SELECT folio, tipo_equipo, sector,
                       COALESCE(NULLIF(TRIM(estado_solicitud), ''),
                                CASE WHEN COALESCE(atendida, FALSE) THEN 'APROBADA' ELSE 'PENDIENTE' END) AS estado_norm
                FROM solicitudes_contacto
                WHERE NOT COALESCE(eliminada, FALSE)
                  AND folio IS NOT NULL
                  AND UPPER(TRIM(folio)) = @folio
                ORDER BY id_solicitud DESC
                LIMIT 1;";

            using (var cmdSol = new NpgsqlCommand(sqlSolicitud, conexion))
            {
                cmdSol.Parameters.AddWithValue("folio", folioNormalizado);

                using var lectorSol = cmdSol.ExecuteReader();
                if (lectorSol.Read())
                {
                    string folioSol = lectorSol.GetString(0).Trim().ToUpperInvariant();
                    string? tipoEquipo = lectorSol.IsDBNull(1) ? null : lectorSol.GetString(1).Trim();
                    string? sector = lectorSol.IsDBNull(2) ? null : lectorSol.GetString(2).Trim();
                    string estadoSol = lectorSol.GetString(3).Trim().ToUpperInvariant();

                    string equipoMostrar = !string.IsNullOrWhiteSpace(tipoEquipo)
                        ? tipoEquipo
                        : (!string.IsNullOrWhiteSpace(sector)
                            ? $"Equipo en acero inoxidable ({sector})"
                            : "Equipo de proceso en acero inoxidable");

                    if (estadoSol == "RECHAZADA")
                    {
                        return new SeguimientoPublicoProyectoDTO
                        {
                            Folio = folioSol,
                            NombreProyecto = equipoMostrar,
                            EstadoSeguimiento = "RECHAZADA",
                            EtapaFabricacion = "RECHAZADA",
                            FechaCompromisoEntrega = null
                        };
                    }

                    if (estadoSol == "APROBADA")
                    {
                        return new SeguimientoPublicoProyectoDTO
                        {
                            Folio = folioSol,
                            NombreProyecto = equipoMostrar,
                            EstadoSeguimiento = "APROBADO",
                            EtapaFabricacion = "Aprobado / Anticipo Recibido",
                            FechaCompromisoEntrega = null
                        };
                    }

                    return new SeguimientoPublicoProyectoDTO
                    {
                        Folio = folioSol,
                        NombreProyecto = equipoMostrar,
                        EstadoSeguimiento = "PENDIENTE",
                        EtapaFabricacion = "PENDIENTE",
                        FechaCompromisoEntrega = null
                    };
                }
            }

            return null;
        }
    }
}
