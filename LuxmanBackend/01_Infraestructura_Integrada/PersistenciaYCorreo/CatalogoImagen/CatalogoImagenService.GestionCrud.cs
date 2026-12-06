using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Npgsql;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Operaciones administrativas de subida, reemplazo y eliminación física/lógica de imágenes del catálogo.
    /// </summary>
    public partial class CatalogoImagenService
    {
        public async Task<CatalogoImagenDTO> SubirNuevaAsync(string? sector, string? categoriaEquipo, IFormFile? archivo)
        {
            string? sectorOficial = NormalizarSectorOficial(sector);
            if (sectorOficial == null)
                throw new ArgumentException("Selecciona uno de los 4 sectores oficiales (Agroalimentaria, Farmacéutica, Cosmética o Química).");

            string categoriaFinal = NormalizarCategoriaEquipo(categoriaEquipo, sectorOficial);
            var (nombreInterno, mimeType) = await GuardarArchivoValidadoAsync(archivo);

            try
            {
                using var conexion = new NpgsqlConnection(cadenaConexion);
                conexion.Open();
                AsegurarTabla(conexion);

                int siguienteOrden;
                using (var cmdOrden = new NpgsqlCommand("SELECT COALESCE(MAX(orden), 0) + 1 FROM catalogo_imagenes;", conexion))
                {
                    siguienteOrden = Convert.ToInt32(cmdOrden.ExecuteScalar());
                }

                DateTime ahora = MemebretePdfService.AhoraMexico();

                using var cmd = new NpgsqlCommand(@"
                    INSERT INTO catalogo_imagenes (
                        sector, categoria_equipo, archivo_fisico, mime_type, orden, fecha_creacion, fecha_actualizacion
                    )
                    VALUES (
                        @sector, @categoria_equipo, @archivo_fisico, @mime_type, @orden, @ahora, @ahora
                    )
                    RETURNING id_imagen;", conexion);

                cmd.Parameters.AddWithValue("sector", sectorOficial);
                cmd.Parameters.AddWithValue("categoria_equipo", categoriaFinal);
                cmd.Parameters.AddWithValue("archivo_fisico", nombreInterno);
                cmd.Parameters.AddWithValue("mime_type", mimeType);
                cmd.Parameters.AddWithValue("orden", siguienteOrden);
                cmd.Parameters.AddWithValue("ahora", ahora);

                int nuevoId = (int)cmd.ExecuteScalar()!;

                return new CatalogoImagenDTO
                {
                    IdImagen = nuevoId,
                    Sector = sectorOficial,
                    CategoriaEquipo = categoriaFinal,
                    Orden = siguienteOrden,
                    UrlImagen = ConstruirUrlPublica(nuevoId, ahora)
                };
            }
            catch
            {
                EliminarArchivoSilencioso(nombreInterno);
                throw;
            }
        }

        public async Task<CatalogoImagenDTO?> ReemplazarAsync(int idImagen, IFormFile? archivo)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            string? archivoAnterior = null;
            string sector = "";
            string categoria = "";
            int orden = 1;

            using (var cmdBuscar = new NpgsqlCommand(@"
                SELECT archivo_fisico, sector, categoria_equipo, orden
                FROM catalogo_imagenes
                WHERE id_imagen = @id;", conexion))
            {
                cmdBuscar.Parameters.AddWithValue("id", idImagen);
                using var lector = cmdBuscar.ExecuteReader();
                if (!lector.Read()) return null;

                archivoAnterior = lector.GetString(0);
                sector = lector.GetString(1);
                categoria = lector.GetString(2);
                orden = lector.GetInt32(3);
            }

            var (nuevoArchivo, nuevoMime) = await GuardarArchivoValidadoAsync(archivo);

            try
            {
                DateTime ahora = MemebretePdfService.AhoraMexico();

                using var cmdActualizar = new NpgsqlCommand(@"
                    UPDATE catalogo_imagenes
                    SET archivo_fisico = @archivo,
                        mime_type = @mime,
                        fecha_actualizacion = @ahora
                    WHERE id_imagen = @id;", conexion);

                cmdActualizar.Parameters.AddWithValue("archivo", nuevoArchivo);
                cmdActualizar.Parameters.AddWithValue("mime", nuevoMime);
                cmdActualizar.Parameters.AddWithValue("ahora", ahora);
                cmdActualizar.Parameters.AddWithValue("id", idImagen);
                cmdActualizar.ExecuteNonQuery();

                if (!string.IsNullOrWhiteSpace(archivoAnterior) && !string.Equals(archivoAnterior, nuevoArchivo, StringComparison.Ordinal))
                {
                    EliminarArchivoSilencioso(archivoAnterior);
                }

                return new CatalogoImagenDTO
                {
                    IdImagen = idImagen,
                    Sector = sector,
                    CategoriaEquipo = categoria,
                    Orden = orden,
                    UrlImagen = ConstruirUrlPublica(idImagen, ahora)
                };
            }
            catch
            {
                EliminarArchivoSilencioso(nuevoArchivo);
                throw;
            }
        }

        public (bool Eliminado, string Sector, string CategoriaEquipo) Eliminar(int idImagen)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var cmd = new NpgsqlCommand(@"
                DELETE FROM catalogo_imagenes
                WHERE id_imagen = @id
                RETURNING archivo_fisico, sector, categoria_equipo;", conexion);
            cmd.Parameters.AddWithValue("id", idImagen);

            using var lector = cmd.ExecuteReader();
            if (!lector.Read())
                return (false, "", "");

            string archivo = lector.GetString(0);
            string sector = lector.GetString(1);
            string categoria = lector.GetString(2);
            lector.Close();

            EliminarArchivoSilencioso(archivo);
            return (true, sector, categoria);
        }
    }
}
