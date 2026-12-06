using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Npgsql;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Creación de la tabla catalogo_imagenes, carga inicial de las 20 fotografías semilla
    /// desde assets/img/equipos y auto-recuperación de archivos físicos en volúmenes limpios.
    /// </summary>
    public partial class CatalogoImagenService
    {
        private static string? BuscarCarpetaSemillas()
        {
            string[] candidatas =
            {
                Path.Combine(AppContext.BaseDirectory, "assets", "img", "equipos"),
                Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "..", "assets", "img", "equipos")),
                Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "assets", "img", "equipos"))
            };

            return candidatas.FirstOrDefault(Directory.Exists);
        }

        public static void AsegurarTabla(NpgsqlConnection conexion)
        {
            ConfiguracionSistemaService.AsegurarTabla(conexion);

            using var cmd = new NpgsqlCommand(@"
                CREATE TABLE IF NOT EXISTS catalogo_imagenes (
                    id_imagen           SERIAL PRIMARY KEY,
                    sector              VARCHAR(60) NOT NULL CHECK (sector IN ('Agroalimentaria', 'Farmacéutica', 'Cosmética', 'Química')),
                    categoria_equipo    VARCHAR(100) NOT NULL,
                    archivo_fisico      VARCHAR(200) NOT NULL,
                    mime_type           VARCHAR(60) NOT NULL DEFAULT 'image/jpeg',
                    orden               INTEGER NOT NULL DEFAULT 1,
                    fecha_creacion      TIMESTAMP NOT NULL DEFAULT NOW(),
                    fecha_actualizacion TIMESTAMP NOT NULL DEFAULT NOW()
                );

                CREATE INDEX IF NOT EXISTS idx_catalogo_imagenes_sector ON catalogo_imagenes(sector, orden, id_imagen);", conexion);
            cmd.ExecuteNonQuery();
        }

        public void AsegurarInicializacion()
        {
            Directory.CreateDirectory(rutaAlmacenamiento);

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            string? carpetaSemillas = BuscarCarpetaSemillas();

            bool yaInicializado;
            using (var cmdFlag = new NpgsqlCommand(
                "SELECT valor FROM configuracion_sistema WHERE clave = @clave;", conexion))
            {
                cmdFlag.Parameters.AddWithValue("clave", ConfiguracionSistemaService.ClaveCatalogoInicializado);
                yaInicializado = string.Equals(cmdFlag.ExecuteScalar() as string, "true", StringComparison.OrdinalIgnoreCase);
            }

            long conteoActual;
            using (var cmdConteo = new NpgsqlCommand("SELECT COUNT(*) FROM catalogo_imagenes;", conexion))
            {
                conteoActual = (long)cmdConteo.ExecuteScalar()!;
            }

            if (!yaInicializado && conteoActual == 0 && carpetaSemillas != null)
            {
                using var transaccion = conexion.BeginTransaction();
                DateTime ahora = MemebretePdfService.AhoraMexico();

                foreach (var item in ParametrosCatalogoImagen.SemillasIniciales)
                {
                    string rutaOrigen = Path.Combine(carpetaSemillas, $"{item.NumeroArchivoOriginal}.jpg");
                    if (!File.Exists(rutaOrigen)) continue;

                    string nombreInterno = $"seed_{item.NumeroArchivoOriginal:D2}.jpg";
                    string rutaDestino = Path.Combine(rutaAlmacenamiento, nombreInterno);
                    if (!File.Exists(rutaDestino))
                    {
                        File.Copy(rutaOrigen, rutaDestino, overwrite: false);
                    }

                    using var cmdInsert = new NpgsqlCommand(@"
                        INSERT INTO catalogo_imagenes (
                            sector, categoria_equipo, archivo_fisico, mime_type, orden, fecha_creacion, fecha_actualizacion
                        )
                        VALUES (
                            @sector, @categoria_equipo, @archivo_fisico, 'image/jpeg', @orden, @ahora, @ahora
                        );", conexion, transaccion);

                    cmdInsert.Parameters.AddWithValue("sector", item.Sector);
                    cmdInsert.Parameters.AddWithValue("categoria_equipo", item.CategoriaEquipo);
                    cmdInsert.Parameters.AddWithValue("archivo_fisico", nombreInterno);
                    cmdInsert.Parameters.AddWithValue("orden", item.Orden);
                    cmdInsert.Parameters.AddWithValue("ahora", ahora);
                    cmdInsert.ExecuteNonQuery();
                }

                using (var cmdMarcar = new NpgsqlCommand(@"
                    INSERT INTO configuracion_sistema (clave, valor, fecha_actualizacion)
                    VALUES (@clave, 'true', @ahora)
                    ON CONFLICT (clave) DO UPDATE SET valor = 'true', fecha_actualizacion = EXCLUDED.fecha_actualizacion;",
                    conexion, transaccion))
                {
                    cmdMarcar.Parameters.AddWithValue("clave", ConfiguracionSistemaService.ClaveCatalogoInicializado);
                    cmdMarcar.Parameters.AddWithValue("ahora", ahora);
                    cmdMarcar.ExecuteNonQuery();
                }

                transaccion.Commit();
                return;
            }

            // si la BD ya tenia semillas registradas pero el volumen se recreo limpio, restaura las semillas faltantes
            if (carpetaSemillas != null && conteoActual > 0)
            {
                var archivosActuales = new List<string>();
                using (var cmdArchivos = new NpgsqlCommand("SELECT archivo_fisico FROM catalogo_imagenes;", conexion))
                using (var lector = cmdArchivos.ExecuteReader())
                {
                    while (lector.Read())
                    {
                        archivosActuales.Add(lector.GetString(0));
                    }
                }

                foreach (string nombreArchivo in archivosActuales)
                {
                    if (!nombreArchivo.StartsWith("seed_", StringComparison.OrdinalIgnoreCase)) continue;
                    string rutaDestino = Path.Combine(rutaAlmacenamiento, Path.GetFileName(nombreArchivo));
                    if (File.Exists(rutaDestino)) continue;

                    string digitos = new string(nombreArchivo.Where(char.IsDigit).ToArray());
                    if (int.TryParse(digitos, out int numOriginal))
                    {
                        string rutaOrigen = Path.Combine(carpetaSemillas, $"{numOriginal}.jpg");
                        if (File.Exists(rutaOrigen))
                        {
                            File.Copy(rutaOrigen, rutaDestino, overwrite: false);
                        }
                    }
                }
            }
        }
    }
}
