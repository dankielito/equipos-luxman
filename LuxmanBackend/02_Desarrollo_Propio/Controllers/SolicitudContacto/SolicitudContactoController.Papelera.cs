using System;
using Microsoft.AspNetCore.Mvc;
using LuxmanErp.Parametros;

namespace LuxmanErp.Controllers
{
    /// <summary>
    /// Operaciones de papelera de reciclaje y eliminación definitiva de solicitudes de contacto.
    /// </summary>
    public partial class SolicitudContactoController
    {
        [HttpGet("papelera")]
        public IActionResult ListarPapelera([FromHeader(Name = ParametrosSolicitudes.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenValido(token))
                return Unauthorized("Sesión no válida.");

            try
            {
                return Ok(servicio.ListarPapelera());
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo consultar la papelera de solicitudes.");
            }
        }

        [HttpPatch("{id_solicitud:int}/papelera")]
        public IActionResult EnviarAPapelera(
            int id_solicitud,
            [FromHeader(Name = ParametrosSolicitudes.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenValido(token))
                return Unauthorized("Sesión no válida.");

            try
            {
                var actualizada = servicio.EnviarAPapelera(id_solicitud);
                if (actualizada == null)
                    return NotFound("No se encontró la solicitud activa indicada.");

                return Ok(actualizada);
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo mover la solicitud a la papelera.");
            }
        }

        [HttpPatch("{id_solicitud:int}/restaurar")]
        public IActionResult RestaurarDePapelera(
            int id_solicitud,
            [FromHeader(Name = ParametrosSolicitudes.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenValido(token))
                return Unauthorized("Sesión no válida.");

            try
            {
                var restaurada = servicio.RestaurarDePapelera(id_solicitud);
                if (restaurada == null)
                    return NotFound("No se encontró la solicitud indicada en la papelera.");

                return Ok(restaurada);
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo restaurar la solicitud desde la papelera.");
            }
        }

        [HttpDelete("papelera")]
        public IActionResult VaciarPapelera([FromHeader(Name = ParametrosSolicitudes.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenValido(token))
                return Unauthorized("Sesión no válida.");

            try
            {
                int eliminadas = servicio.VaciarPapelera();
                return Ok(new RespuestaVaciarPapeleraSolicitudesDTO { Eliminadas = eliminadas });
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo vaciar la papelera de solicitudes.");
            }
        }

        [HttpDelete("{id_solicitud:int}")]
        public IActionResult EliminarDefinitivamente(
            int id_solicitud,
            [FromHeader(Name = ParametrosSolicitudes.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenValido(token))
                return Unauthorized("Sesión no válida.");

            try
            {
                var eliminada = servicio.EliminarDefinitivamente(id_solicitud);
                if (eliminada == null)
                    return NotFound("No se encontró la solicitud indicada.");

                return NoContent();
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo eliminar definitivamente la solicitud.");
            }
        }
    }
}
