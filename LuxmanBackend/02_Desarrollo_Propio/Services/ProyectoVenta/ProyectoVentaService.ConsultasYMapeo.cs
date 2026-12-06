using System;
using System.Collections.Generic;
using System.Globalization;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Consultas de listado, búsqueda por identificador y mapeo desde NpgsqlDataReader a ProyectoVenta.
    /// </summary>
    public partial class ProyectoVentaService
    {
        public List<ProyectoVenta> Listar(bool eliminados = false)
        {
            var lista = new List<ProyectoVenta>();

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using (var asegurarCalc = new NpgsqlCommand(@"
                CREATE TABLE IF NOT EXISTS calculos_tanques (
                    id_calculo SERIAL PRIMARY KEY,
                    numero_folio INTEGER DEFAULT 1,
                    radio_m NUMERIC(10,4) DEFAULT 1,
                    longitud_m NUMERIC(10,4) DEFAULT 1,
                    tipo_fondo VARCHAR(30) DEFAULT 'Plano',
                    diametro_m NUMERIC(10,4) DEFAULT 2,
                    litros_tanque NUMERIC(14,2) DEFAULT 1,
                    perimetro_m NUMERIC(10,4) DEFAULT 1,
                    area_lamina_m2 NUMERIC(12,4) DEFAULT 1,
                    medida_hoja VARCHAR(20) DEFAULT '1.22x2.44',
                    cantidad_hojas INTEGER DEFAULT 1
                );", conexion))
            {
                asegurarCalc.ExecuteNonQuery();
            }

            string orden = eliminados
                ? " ORDER BY pv.fecha_creacion DESC, pv.id_proyecto DESC;"
                : " ORDER BY pv.numero_folio ASC, pv.fecha_creacion DESC;";

            using var comando = new NpgsqlCommand(
                ParametrosProyectoVenta.SelectBaseProyectos + " WHERE COALESCE(pv.eliminado, FALSE) = @eliminado" + orden,
                conexion);
            comando.Parameters.AddWithValue("eliminado", eliminados);

            using var lector = comando.ExecuteReader();
            while (lector.Read())
            {
                lista.Add(Mapear(lector));
            }

            return lista;
        }

        public ProyectoVenta? ObtenerPorId(int id_proyecto)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(
                ParametrosProyectoVenta.SelectBaseProyectos + " WHERE pv.id_proyecto = @id_proyecto;",
                conexion);
            comando.Parameters.AddWithValue("id_proyecto", id_proyecto);

            using var lector = comando.ExecuteReader();
            return lector.Read() ? Mapear(lector) : null;
        }

        private static ProyectoVenta Mapear(NpgsqlDataReader lector)
        {
            int idProy = lector.GetInt32(0);
            int numFolio = lector.IsDBNull(1) ? idProy : lector.GetInt32(1);
            if (numFolio <= 0) numFolio = idProy;
            DateTime fechaCreacion = lector.IsDBNull(16) ? DateTime.Now : lector.GetDateTime(16);
            string? folioGuardado = lector.FieldCount > 30 && !lector.IsDBNull(30)
                ? lector.GetString(30).Trim()
                : null;

            bool actaGenerada = lector.FieldCount > 31 && !lector.IsDBNull(31) && lector.GetBoolean(31);
            DateTimeOffset? fechaActa = null;
            if (lector.FieldCount > 32 && !lector.IsDBNull(32))
            {
                object valFechaActa = lector.GetValue(32);
                if (valFechaActa is DateTimeOffset dto)
                    fechaActa = dto;
                else if (valFechaActa is DateTime dt)
                    fechaActa = new DateTimeOffset(DateTime.SpecifyKind(dt, DateTimeKind.Utc));
            }
            string? receptorActa = lector.FieldCount > 33 && !lector.IsDBNull(33)
                ? lector.GetString(33)
                : null;

            return new ProyectoVenta
            {
                IdProyecto = idProy,
                NumeroFolio = numFolio,
                CodigoFolio = !string.IsNullOrWhiteSpace(folioGuardado)
                    ? folioGuardado.ToUpperInvariant()
                    : FormatearCodigoFolio(numFolio, fechaCreacion),
                IdCliente = lector.IsDBNull(2) ? null : lector.GetInt32(2),
                NombreCliente = lector.IsDBNull(3) ? null : lector.GetString(3),
                IdSolicitud = lector.IsDBNull(4) ? null : lector.GetInt32(4),
                IdCalculo = lector.IsDBNull(5) ? null : lector.GetInt32(5),
                NombreProyecto = lector.IsDBNull(6) ? "" : lector.GetString(6),
                Sector = lector.IsDBNull(7) ? "Otro" : lector.GetString(7),
                MontoCotizado = lector.IsDBNull(8) ? 0m : lector.GetDecimal(8),
                PorcentajeAnticipo = lector.IsDBNull(9) ? 0m : lector.GetDecimal(9),
                MontoAnticipo = lector.IsDBNull(10) ? 0m : lector.GetDecimal(10),
                RfcFacturacion = lector.IsDBNull(11) ? null : lector.GetString(11),
                RazonSocialFacturacion = lector.IsDBNull(12) ? null : lector.GetString(12),
                EstadoVenta = lector.IsDBNull(13) ? "COTIZADO" : lector.GetString(13),
                EtapaFabricacion = lector.IsDBNull(14) ? "Cotizado" : lector.GetString(14),
                ActaEntregaGenerada = actaGenerada,
                FechaActaEntrega = fechaActa,
                NombreReceptorActa = receptorActa,
                FechaCompromisoEntrega = lector.IsDBNull(15)
                    ? null
                    : lector.GetDateTime(15).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                FechaCreacion = fechaCreacion,
                FechaCierre = lector.IsDBNull(17) ? null : lector.GetDateTime(17),
                Eliminado = !lector.IsDBNull(18) && lector.GetBoolean(18),
                FolioCalculo = lector.IsDBNull(19) ? null : lector.GetInt32(19),
                UsoCfdi = lector.IsDBNull(20) ? null : lector.GetString(20),
                RegimenFiscal = lector.IsDBNull(21) ? null : lector.GetString(21),
                MetodoPago = lector.IsDBNull(22) ? null : lector.GetString(22),
                FormaPago = lector.IsDBNull(23) ? null : lector.GetString(23),
                SubtotalFactura = lector.IsDBNull(24) ? 0m : lector.GetDecimal(24),
                IvaFactura = lector.IsDBNull(25) ? 0m : lector.GetDecimal(25),
                TotalFactura = lector.IsDBNull(26) ? 0m : lector.GetDecimal(26),
                EstadoFacturacion = lector.IsDBNull(27) ? "PENDIENTE" : lector.GetString(27),
                FolioFactura = lector.IsDBNull(28) ? null : lector.GetString(28),
                FechaFacturacion = lector.IsDBNull(29) ? null : lector.GetDateTime(29)
            };
        }
    }
}
