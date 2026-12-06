using System;
using System.IO;
using System.Linq;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Configuration;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    public class CatalogoImagenDTO
    {
        [JsonPropertyName("id_imagen")]
        public int IdImagen { get; set; }

        [JsonPropertyName("sector")]
        public string Sector { get; set; } = "";

        [JsonPropertyName("categoria_equipo")]
        public string CategoriaEquipo { get; set; } = "";

        [JsonPropertyName("orden")]
        public int Orden { get; set; }

        [JsonPropertyName("url_imagen")]
        public string UrlImagen { get; set; } = "";
    }

    /// <summary>
    /// Servicio de administración del catálogo visual de equipos agrupado por los 4 sectores oficiales
    /// en volumen persistente. Contiene constructor y utilidades de normalización y rutas.
    /// </summary>
    public partial class CatalogoImagenService
    {
        public const long TamanoMaximoBytes = ParametrosCatalogoImagen.TamanoMaximoBytes;
        public static readonly string[] SectoresOficiales = ParametrosCatalogoImagen.SectoresOficiales;
        public static readonly string[] CategoriasShowcase = ParametrosCatalogoImagen.CategoriasShowcase;

        private readonly string cadenaConexion;
        private readonly string rutaAlmacenamiento;

        public CatalogoImagenService(IConfiguration configuracion)
        {
            cadenaConexion = configuracion.GetConnectionString("DefaultConnection")
                ?? configuracion.GetConnectionString("LuxmanDb")
                ?? throw new InvalidOperationException("No se encontro la cadena de conexion en el appsettings.");

            string? rutaEnv = Environment.GetEnvironmentVariable(ParametrosCatalogoImagen.EnvRutaAlmacenamiento);
            string? rutaConf = !string.IsNullOrWhiteSpace(rutaEnv)
                ? rutaEnv.Trim()
                : configuracion[ParametrosCatalogoImagen.EnvRutaAlmacenamiento]?.Trim();

            rutaAlmacenamiento = !string.IsNullOrWhiteSpace(rutaConf)
                ? Path.GetFullPath(rutaConf)
                : Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), ParametrosCatalogoImagen.CarpetaAlmacenamientoPorDefecto));

            Directory.CreateDirectory(rutaAlmacenamiento);
        }

        public static string CategoriaPorDefectoParaSector(string sector) => sector switch
        {
            "Agroalimentaria" => "Marmitas Industriales",
            "Farmacéutica" => "Tanques de Proceso y Almacén",
            "Cosmética" => "Tanques Enchaquetados",
            "Química" => "Reactores Químicos",
            _ => "Tanques de Proceso y Almacén"
        };

        public static string? NormalizarSectorOficial(string? sector)
        {
            if (string.IsNullOrWhiteSpace(sector)) return null;
            string limpio = sector.Trim();
            return SectoresOficiales.FirstOrDefault(
                s => string.Equals(s, limpio, StringComparison.OrdinalIgnoreCase));
        }

        public static string NormalizarCategoriaEquipo(string? categoria, string sectorOficial)
        {
            if (!string.IsNullOrWhiteSpace(categoria))
            {
                string limpia = categoria.Trim();
                var coincidencia = CategoriasShowcase.FirstOrDefault(
                    c => string.Equals(c, limpia, StringComparison.OrdinalIgnoreCase));
                if (coincidencia != null) return coincidencia;
            }
            return CategoriaPorDefectoParaSector(sectorOficial);
        }

        private static string ConstruirUrlPublica(int idImagen, DateTime fechaActualizacion)
        {
            long version = fechaActualizacion.Ticks / TimeSpan.TicksPerMillisecond;
            return $"/api/catalogo/imagen/{idImagen}?v={version}";
        }
    }
}
