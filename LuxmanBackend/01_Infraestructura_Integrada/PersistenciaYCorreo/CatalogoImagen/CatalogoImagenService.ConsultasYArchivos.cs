using System;
using System.Collections.Generic;
using System.IO;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Npgsql;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Consulta pública del catálogo, entrega de binarios en disco y validación de firmas mágicas de imagen.
    /// </summary>
    public partial class CatalogoImagenService
    {
        public List<CatalogoImagenDTO> Listar(string? sectorFiltro = null)
        {
            var lista = new List<CatalogoImagenDTO>();

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            string? sectorNorm = NormalizarSectorOficial(sectorFiltro);
            string whereSql = sectorNorm != null ? "WHERE sector = @sector" : "";

            using var cmd = new NpgsqlCommand($@"
                SELECT id_imagen, sector, categoria_equipo, orden, fecha_actualizacion
                FROM catalogo_imagenes
                {whereSql}
                ORDER BY orden ASC, id_imagen ASC;", conexion);

            if (sectorNorm != null)
            {
                cmd.Parameters.AddWithValue("sector", sectorNorm);
            }

            using var lector = cmd.ExecuteReader();
            while (lector.Read())
            {
                int idImg = lector.GetInt32(0);
                DateTime fechaAct = lector.GetDateTime(4);
                lista.Add(new CatalogoImagenDTO
                {
                    IdImagen = idImg,
                    Sector = lector.GetString(1),
                    CategoriaEquipo = lector.GetString(2),
                    Orden = lector.GetInt32(3),
                    UrlImagen = ConstruirUrlPublica(idImg, fechaAct)
                });
            }

            return lista;
        }

        public (string RutaCompleta, string MimeType)? ObtenerArchivoFisico(int idImagen)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var cmd = new NpgsqlCommand(@"
                SELECT archivo_fisico, mime_type
                FROM catalogo_imagenes
                WHERE id_imagen = @id;", conexion);
            cmd.Parameters.AddWithValue("id", idImagen);

            using var lector = cmd.ExecuteReader();
            if (!lector.Read()) return null;

            string nombreSeguro = Path.GetFileName(lector.GetString(0));
            string mime = lector.GetString(1);
            string ruta = Path.Combine(rutaAlmacenamiento, nombreSeguro);

            if (!File.Exists(ruta)) return null;
            return (ruta, string.IsNullOrWhiteSpace(mime) ? ParametrosCatalogoImagen.MimeJpegPorDefecto : mime);
        }

        private static (string Extension, string MimeType) ValidarCabeceraImagen(byte[] cabecera)
        {
            // JPEG: FF D8 FF
            if (cabecera.Length >= 3 && cabecera[0] == 0xFF && cabecera[1] == 0xD8 && cabecera[2] == 0xFF)
                return (".jpg", "image/jpeg");

            // PNG: 89 50 4E 47 0D 0A 1A 0A
            if (cabecera.Length >= 8 &&
                cabecera[0] == 0x89 && cabecera[1] == 0x50 && cabecera[2] == 0x4E && cabecera[3] == 0x47)
                return (".png", "image/png");

            // WEBP: RIFF....WEBP
            if (cabecera.Length >= 12 &&
                cabecera[0] == 0x52 && cabecera[1] == 0x49 && cabecera[2] == 0x46 && cabecera[3] == 0x46 &&
                cabecera[8] == 0x57 && cabecera[9] == 0x45 && cabecera[10] == 0x42 && cabecera[11] == 0x50)
                return (".webp", "image/webp");

            // GIF: GIF87a / GIF89a
            if (cabecera.Length >= 6 &&
                cabecera[0] == 0x47 && cabecera[1] == 0x49 && cabecera[2] == 0x46 && cabecera[3] == 0x38)
                return (".gif", "image/gif");

            throw new ArgumentException("Formato de imagen no válido. Sube una fotografía en formato JPG, PNG o WebP.");
        }

        private async Task<(string NombreInterno, string MimeType)> GuardarArchivoValidadoAsync(IFormFile? archivo)
        {
            if (archivo == null || archivo.Length <= 0)
                throw new ArgumentException("Selecciona una imagen válida para continuar.");

            if (archivo.Length > TamanoMaximoBytes)
                throw new ArgumentException("La imagen supera el tamaño máximo permitido de 12 MB.");

            Directory.CreateDirectory(rutaAlmacenamiento);

            byte[] cabecera = new byte[16];
            await using (var flujoLectura = archivo.OpenReadStream())
            {
                int leidos = await flujoLectura.ReadAsync(cabecera.AsMemory(0, cabecera.Length));
                if (leidos < 4)
                    throw new ArgumentException("El archivo de imagen está vacío o dañado.");
            }

            var (extension, mimeType) = ValidarCabeceraImagen(cabecera);
            string nombreInterno = $"cat_{Guid.NewGuid():N}{extension}";
            string rutaCompleta = Path.Combine(rutaAlmacenamiento, nombreInterno);

            await using (var flujoSalida = new FileStream(rutaCompleta, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            {
                await archivo.CopyToAsync(flujoSalida);
            }

            return (nombreInterno, mimeType);
        }

        private void EliminarArchivoSilencioso(string nombreArchivo)
        {
            try
            {
                string seguro = Path.GetFileName(nombreArchivo);
                if (string.IsNullOrWhiteSpace(seguro)) return;
                string ruta = Path.Combine(rutaAlmacenamiento, seguro);
                if (File.Exists(ruta))
                {
                    File.Delete(ruta);
                }
            }
            catch (Exception err)
            {
                Console.WriteLine("[Catalogo Aviso] No se pudo borrar archivo fisico anterior: " + err.Message);
            }
        }
    }
}
