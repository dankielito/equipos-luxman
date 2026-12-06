using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text.RegularExpressions;
using Microsoft.Extensions.Configuration;
using Npgsql;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Servicio central de ventas, cierre comercial, facturación CFDI, etapas de fabricación
    /// y seguimiento público. Contiene el constructor y utilidades de folios consecutivos.
    /// </summary>
    public partial class ProyectoVentaService
    {
        private readonly string cadenaConexion;

        public static readonly string[] EtapasValidas = ParametrosProyectoVenta.EtapasValidas;

        public ProyectoVentaService(IConfiguration configuracion)
        {
            cadenaConexion = configuracion.GetConnectionString("DefaultConnection")
                ?? configuracion.GetConnectionString("LuxmanDb")
                ?? throw new InvalidOperationException("No se encontro la cadena de conexion en el appsettings.");
        }

        public static string FormatearCodigoFolio(int numeroFolio, DateTime fechaCreacion)
        {
            int anio = fechaCreacion == default ? ParametrosProyectoVenta.AnioFolioPorDefecto : fechaCreacion.Year;
            return $"LUX-{anio}-{Math.Max(1, numeroFolio):D3}";
        }

        public static int ExtraerNumeroDeCodigoFolio(string? codigoFolio)
        {
            if (string.IsNullOrWhiteSpace(codigoFolio)) return 0;
            var match = Regex.Match(codigoFolio.Trim(), ParametrosProyectoVenta.PatronSufijoNumericoFolio);
            return match.Success && int.TryParse(match.Groups[1].Value, NumberStyles.Integer, CultureInfo.InvariantCulture, out int num) && num > 0
                ? num
                : 0;
        }

        // calcula el siguiente folio consecutivo LUX-YYYY-NNN tomando el numero mas alto entre proyectos_venta y solicitudes_contacto
        public static (int NumeroFolio, string CodigoFolio) ObtenerSiguienteFolioConsecutivoGlobal(
            NpgsqlConnection conexion,
            DateTime fechaReferencia,
            NpgsqlTransaction? transaccion = null)
        {
            if (transaccion != null)
            {
                using var cmdLock = new NpgsqlCommand(
                    $"SELECT pg_advisory_xact_lock({ParametrosProyectoVenta.IdBloqueoFolioGlobal});",
                    conexion,
                    transaccion);
                cmdLock.ExecuteNonQuery();
            }

            int maxNumero = 0;

            using (var cmdMaxProy = new NpgsqlCommand(
                "SELECT COALESCE(MAX(numero_folio), 0) FROM proyectos_venta;",
                conexion,
                transaccion))
            {
                object? val = cmdMaxProy.ExecuteScalar();
                if (val != null && val != DBNull.Value)
                {
                    maxNumero = Math.Max(maxNumero, Convert.ToInt32(val));
                }
            }

            using (var cmdFoliosProy = new NpgsqlCommand(
                "SELECT folio FROM proyectos_venta WHERE folio IS NOT NULL AND TRIM(folio) <> '';",
                conexion,
                transaccion))
            using (var lectorProy = cmdFoliosProy.ExecuteReader())
            {
                while (lectorProy.Read())
                {
                    maxNumero = Math.Max(maxNumero, ExtraerNumeroDeCodigoFolio(lectorProy.GetString(0)));
                }
            }

            using (var cmdFoliosSol = new NpgsqlCommand(
                "SELECT folio FROM solicitudes_contacto WHERE folio IS NOT NULL AND TRIM(folio) <> '';",
                conexion,
                transaccion))
            using (var lectorSol = cmdFoliosSol.ExecuteReader())
            {
                while (lectorSol.Read())
                {
                    maxNumero = Math.Max(maxNumero, ExtraerNumeroDeCodigoFolio(lectorSol.GetString(0)));
                }
            }

            int siguiente = maxNumero + 1;
            int anio = fechaReferencia == default ? MemebretePdfService.AhoraMexico().Year : fechaReferencia.Year;
            return (siguiente, $"LUX-{anio}-{siguiente:D3}");
        }

        private static int ObtenerMenorFolioDisponible(NpgsqlConnection conexion, NpgsqlTransaction? transaccion = null)
        {
            var ocupados = new HashSet<int>();
            using (var cmd = new NpgsqlCommand(@"
                SELECT DISTINCT numero_folio
                FROM proyectos_venta
                WHERE NOT COALESCE(eliminado, FALSE) AND numero_folio > 0;", conexion, transaccion))
            using (var lector = cmd.ExecuteReader())
            {
                while (lector.Read())
                {
                    ocupados.Add(lector.GetInt32(0));
                }
            }

            using (var cmdSol = new NpgsqlCommand(@"
                SELECT folio
                FROM solicitudes_contacto
                WHERE folio IS NOT NULL AND TRIM(folio) <> '';", conexion, transaccion))
            using (var lectorSol = cmdSol.ExecuteReader())
            {
                while (lectorSol.Read())
                {
                    int n = ExtraerNumeroDeCodigoFolio(lectorSol.GetString(0));
                    if (n > 0) ocupados.Add(n);
                }
            }

            return CalculoTanqueService.CalcularMenorEnteroDisponible(ocupados.OrderBy(x => x).ToList());
        }

        // obtiene el menor folio de factura disponible (FAC-YYYY-001) para el año indicado
        private static string ObtenerSiguienteFolioFactura(NpgsqlConnection conexion, int anio, NpgsqlTransaction? transaccion = null)
        {
            string prefijo = $"{ParametrosProyectoVenta.PrefijoFolioFacturaAnual}{anio}-";
            var ocupados = new List<int>();

            using var cmd = new NpgsqlCommand(@"
                SELECT folio_factura
                FROM proyectos_venta
                WHERE NOT COALESCE(eliminado, FALSE)
                  AND folio_factura IS NOT NULL
                  AND folio_factura LIKE @patron;", conexion, transaccion);
            cmd.Parameters.AddWithValue("patron", prefijo + "%");

            using var lector = cmd.ExecuteReader();
            while (lector.Read())
            {
                string folio = lector.GetString(0);
                string sufijo = folio.Substring(prefijo.Length);
                if (int.TryParse(sufijo, NumberStyles.Integer, CultureInfo.InvariantCulture, out int num) && num > 0)
                {
                    ocupados.Add(num);
                }
            }

            int menor = CalculoTanqueService.CalcularMenorEnteroDisponible(ocupados);
            return $"{prefijo}{menor:D3}";
        }
    }
}
