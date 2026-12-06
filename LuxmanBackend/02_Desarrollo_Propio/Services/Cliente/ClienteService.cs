using System;
using System.Linq;
using Microsoft.Extensions.Configuration;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Servicio central del directorio de clientes industriales en PostgreSQL.
    /// Contiene el constructor, normalización semántica de sectores y mapeo de filas.
    /// </summary>
    public partial class ClienteService
    {
        private readonly string cadenaConexion;

        public static readonly string[] SectoresValidos = ParametrosClientes.SectoresValidos;

        public ClienteService(IConfiguration configuracion)
        {
            cadenaConexion = configuracion.GetConnectionString("DefaultConnection")
                ?? configuracion.GetConnectionString("LuxmanDb")
                ?? throw new InvalidOperationException("No se encontro la cadena de conexion en el appsettings.");
        }

        public static string NormalizarSector(string? sector)
        {
            if (string.IsNullOrWhiteSpace(sector)) return ParametrosClientes.SectorPorDefecto;
            string limpio = sector.Trim();
            if (string.Equals(limpio, "Otros", StringComparison.OrdinalIgnoreCase))
                return ParametrosClientes.SectorPorDefecto;

            var coincidencia = SectoresValidos.FirstOrDefault(
                s => string.Equals(s, limpio, StringComparison.OrdinalIgnoreCase));
            if (coincidencia != null) return coincidencia;

            if (limpio.Contains("petroquim", StringComparison.OrdinalIgnoreCase) ||
                limpio.Contains("petroquím", StringComparison.OrdinalIgnoreCase))
                return "Petroquímica";

            if (limpio.Contains("aliment", StringComparison.OrdinalIgnoreCase) ||
                limpio.Contains("lact", StringComparison.OrdinalIgnoreCase) ||
                limpio.Contains("láct", StringComparison.OrdinalIgnoreCase) ||
                limpio.Contains("agro", StringComparison.OrdinalIgnoreCase))
                return "Agroalimentaria";

            if (limpio.Contains("farma", StringComparison.OrdinalIgnoreCase))
                return "Farmacéutica";
            if (limpio.Contains("cosmet", StringComparison.OrdinalIgnoreCase) ||
                limpio.Contains("cosmét", StringComparison.OrdinalIgnoreCase))
                return "Cosmética";
            if (limpio.Contains("quim", StringComparison.OrdinalIgnoreCase) ||
                limpio.Contains("quím", StringComparison.OrdinalIgnoreCase))
                return "Química";
            if (limpio.Contains("agua", StringComparison.OrdinalIgnoreCase))
                return "Tratamiento de aguas";
            if (limpio.Contains("miner", StringComparison.OrdinalIgnoreCase))
                return "Minería";
            if (limpio.Contains("energ", StringComparison.OrdinalIgnoreCase))
                return "Energía";
            if (limpio.Contains("construc", StringComparison.OrdinalIgnoreCase))
                return "Construcción Industrial";

            return ParametrosClientes.SectorPorDefecto;
        }

        private static Cliente Mapear(NpgsqlDataReader lector)
        {
            return new Cliente
            {
                IdCliente = lector.GetInt32(0),
                NombreCliente = lector.GetString(1),
                NombreContacto = lector.IsDBNull(2) || string.IsNullOrWhiteSpace(lector.GetString(2))
                    ? ParametrosClientes.ContactoPorDefecto
                    : lector.GetString(2),
                Sector = lector.IsDBNull(3) ? ParametrosClientes.SectorPorDefecto : lector.GetString(3),
                RfcCliente = lector.IsDBNull(4) ? null : lector.GetString(4),
                Telefono = lector.IsDBNull(5) ? null : lector.GetString(5),
                Correo = lector.IsDBNull(6) ? null : lector.GetString(6),
                TieneDescuento = !lector.IsDBNull(7) && lector.GetBoolean(7),
                FechaAlta = lector.IsDBNull(8) ? DateTime.Now : lector.GetDateTime(8)
            };
        }
    }
}
