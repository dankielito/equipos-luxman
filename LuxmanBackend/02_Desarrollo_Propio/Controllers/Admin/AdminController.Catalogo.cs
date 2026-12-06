using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using LuxmanErp.Parametros;
using LuxmanErp.Services;

namespace LuxmanErp.Controllers
{
    /// <summary>
    /// Gestión del catálogo visual de equipos por sector industrial desde el panel TI.
    /// </summary>
    public partial class AdminController
    {
        [HttpGet("catalogo")]
        public IActionResult ListarCatalogo([FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                return Ok(catalogoService.Listar());
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo consultar el catálogo de imágenes.");
            }
        }

        [HttpPost("catalogo")]
        [RequestSizeLimit(ParametrosAdmin.LimiteSubidaImagenBytes)]
        public async Task<IActionResult> SubirImagenCatalogo(
            [FromForm] string? sector,
            [FromForm] string? categoria_equipo,
            [FromForm] IFormFile? imagen,
            [FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                var creada = await catalogoService.SubirNuevaAsync(sector, categoria_equipo, imagen);

                bitacora.Registrar(
                    AdminAuthService.RolAdministrador,
                    ParametrosAdmin.AccionSubidaImagen,
                    $"Nueva fotografía subida al catálogo en el sector {creada.Sector} ({creada.CategoriaEquipo}, registro #{creada.IdImagen}).");

                return Ok(creada);
            }
            catch (ArgumentException errorVal)
            {
                return BadRequest(errorVal.Message);
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudo guardar la imagen en el catálogo: " + error.Message);
            }
        }

        [HttpPut("catalogo/{id_imagen:int}")]
        [RequestSizeLimit(ParametrosAdmin.LimiteSubidaImagenBytes)]
        public async Task<IActionResult> ReemplazarImagenCatalogo(
            int id_imagen,
            [FromForm] IFormFile? imagen,
            [FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                var actualizada = await catalogoService.ReemplazarAsync(id_imagen, imagen);
                if (actualizada == null)
                    return NotFound("No se encontró la imagen indicada en el catálogo.");

                bitacora.Registrar(
                    AdminAuthService.RolAdministrador,
                    ParametrosAdmin.AccionReemplazoImagen,
                    $"Fotografía reemplazada en el sector {actualizada.Sector} ({actualizada.CategoriaEquipo}, registro #{actualizada.IdImagen}).");

                return Ok(actualizada);
            }
            catch (ArgumentException errorVal)
            {
                return BadRequest(errorVal.Message);
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudo reemplazar la imagen: " + error.Message);
            }
        }

        [HttpDelete("catalogo/{id_imagen:int}")]
        public IActionResult EliminarImagenCatalogo(
            int id_imagen,
            [FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                var resultado = catalogoService.Eliminar(id_imagen);
                if (!resultado.Eliminado)
                    return NotFound("No se encontró la imagen indicada en el catálogo.");

                bitacora.Registrar(
                    AdminAuthService.RolAdministrador,
                    ParametrosAdmin.AccionEliminacionImagen,
                    $"Fotografía eliminada del catálogo en el sector {resultado.Sector} ({resultado.CategoriaEquipo}, registro #{id_imagen}).");

                return NoContent();
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudo eliminar la imagen: " + error.Message);
            }
        }
    }
}
