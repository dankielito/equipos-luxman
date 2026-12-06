using System;
using System.Collections.Generic;
using Microsoft.Extensions.Configuration;
using Npgsql;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Servicio central de solicitudes de prospección comercial, folio único LUX-YYYY-NNN
    /// y migración/inicialización de la tabla solicitudes_contacto en PostgreSQL.
    /// </summary>
    public partial class SolicitudContactoService
    {
        private readonly string cadenaConexion;

        public SolicitudContactoService(IConfiguration configuracion)
        {
            cadenaConexion = configuracion.GetConnectionString("DefaultConnection")
                ?? configuracion.GetConnectionString("LuxmanDb")
                ?? throw new InvalidOperationException("No se encontro la cadena de conexion en el appsettings.");
        }

        // sincroniza al arrancar todas las solicitudes activas previas hacia el directorio de clientes
        public void AsegurarInicializacion()
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);
            ClienteService.AsegurarTablaYSemilla(conexion);

            var pendientesSincronizar = new List<(string Nombre, string? Empresa, string Correo, string Telefono, string? Sector)>();
            using (var cmd = new NpgsqlCommand(@"
                SELECT nombre, empresa, correo, telefono, sector
                FROM solicitudes_contacto
                WHERE NOT COALESCE(eliminada, FALSE)
                ORDER BY id_solicitud ASC;", conexion))
            {
                using var lector = cmd.ExecuteReader();
                while (lector.Read())
                {
                    pendientesSincronizar.Add((
                        lector.IsDBNull(0) ? "" : lector.GetString(0),
                        lector.IsDBNull(1) ? null : lector.GetString(1),
                        lector.IsDBNull(2) ? "" : lector.GetString(2),
                        lector.IsDBNull(3) ? "" : lector.GetString(3),
                        lector.IsDBNull(4) ? null : lector.GetString(4)
                    ));
                }
            }

            foreach (var item in pendientesSincronizar)
            {
                if (string.IsNullOrWhiteSpace(item.Correo) && string.IsNullOrWhiteSpace(item.Nombre))
                    continue;

                string? sectorNorm = string.IsNullOrWhiteSpace(item.Sector)
                    ? null
                    : ClienteService.NormalizarSector(item.Sector);

                SincronizarClienteDesdeSolicitud(
                    conexion,
                    item.Nombre.Trim(),
                    string.IsNullOrWhiteSpace(item.Empresa) ? null : item.Empresa.Trim(),
                    item.Correo.Trim(),
                    item.Telefono.Trim(),
                    sectorNorm ?? ParametrosSolicitudes.SectorPorDefecto);
            }
        }

        private static void AsegurarTabla(NpgsqlConnection conexion)
        {
            using (var asegurarColumna = new NpgsqlCommand(@"
                CREATE TABLE IF NOT EXISTS solicitudes_contacto (
                    id_solicitud              SERIAL PRIMARY KEY,
                    folio                     VARCHAR(30),
                    nombre                    VARCHAR(150) NOT NULL,
                    empresa                   VARCHAR(150),
                    correo                    VARCHAR(150) NOT NULL,
                    telefono                  VARCHAR(30) NOT NULL,
                    sector                    VARCHAR(60),
                    tipo_equipo               VARCHAR(100),
                    mensaje                   TEXT,
                    estado_solicitud          VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
                    correo_cotizacion_enviado BOOLEAN NOT NULL DEFAULT FALSE,
                    fecha_correo_cotizacion   TIMESTAMPTZ,
                    id_pdf_cotizacion         VARCHAR(64),
                    atendida                  BOOLEAN DEFAULT FALSE,
                    eliminada                 BOOLEAN NOT NULL DEFAULT FALSE,
                    fecha_eliminacion         TIMESTAMPTZ,
                    fecha_creacion            TIMESTAMP DEFAULT NOW()
                );

                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS folio VARCHAR(30);
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS sector VARCHAR(60);
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS estado_solicitud VARCHAR(20) DEFAULT 'PENDIENTE';
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS correo_cotizacion_enviado BOOLEAN NOT NULL DEFAULT FALSE;
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS fecha_correo_cotizacion TIMESTAMPTZ;
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS id_pdf_cotizacion VARCHAR(64);
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS eliminada BOOLEAN NOT NULL DEFAULT FALSE;
                ALTER TABLE solicitudes_contacto ADD COLUMN IF NOT EXISTS fecha_eliminacion TIMESTAMPTZ;", conexion))
            {
                asegurarColumna.ExecuteNonQuery();
            }

            ProyectoVentaService.AsegurarTabla(conexion);

            using var migrar = new NpgsqlCommand(@"
                UPDATE solicitudes_contacto sc
                SET estado_solicitud = 'APROBADA',
                    atendida = TRUE
                WHERE (sc.estado_solicitud IS NULL OR sc.estado_solicitud = 'PENDIENTE')
                  AND EXISTS (
                      SELECT 1
                      FROM proyectos_venta pv
                      WHERE pv.id_solicitud = sc.id_solicitud
                        AND NOT COALESCE(pv.eliminado, FALSE)
                  );

                UPDATE solicitudes_contacto
                SET estado_solicitud = CASE WHEN COALESCE(atendida, FALSE) THEN 'APROBADA' ELSE 'PENDIENTE' END
                WHERE estado_solicitud IS NULL OR TRIM(estado_solicitud) = '';", conexion);
            migrar.ExecuteNonQuery();
        }
    }
}
