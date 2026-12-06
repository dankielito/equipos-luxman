using System;
using Microsoft.AspNetCore.Mvc;
using LuxmanErp.Parametros;
using LuxmanErp.Services;

namespace LuxmanErp.Controllers
{
    /// <summary>
    /// Administración exclusiva de actas de entrega logística (consulta, PDF, papelera y borrado definitivo).
    /// </summary>
    public partial class AdminController
    {
        [HttpGet("actas_entrega")]
        public IActionResult ListarActasActivas([FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                return Ok(servicioActas.Listar());
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudieron consultar las actas de entrega activas: " + error.Message);
            }
        }

        [HttpGet("actas_entrega/papelera")]
        public IActionResult ListarActasPapelera([FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                return Ok(servicioActas.ListarPapelera());
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudo consultar la papelera de actas de entrega: " + error.Message);
            }
        }

        [HttpGet("actas_entrega/{id_acta:int}/pdf")]
        public IActionResult DescargarPdfActaAdmin(
            int id_acta,
            [FromQuery] bool descargar,
            [FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                var acta = servicioActas.ObtenerPorId(id_acta);
                if (acta == null)
                    return NotFound("No se encontró el acta de entrega solicitada.");

                byte[] bytesPdf = servicioActasPdf.GenerarPdfActa(acta);
                string nombreArchivo = $"{ParametrosAdmin.PrefijoArchivoActaPdf}{acta.CodigoFolio}.pdf";
                return descargar
                    ? File(bytesPdf, ParametrosAdmin.MimePdf, nombreArchivo)
                    : File(bytesPdf, ParametrosAdmin.MimePdf);
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudo generar el PDF del acta: " + error.Message);
            }
        }

        [HttpPatch("actas_entrega/{id_acta:int}/papelera")]
        public IActionResult EnviarActaAPapelera(
            int id_acta,
            [FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                var acta = servicioActas.EnviarAPapelera(id_acta);
                if (acta == null)
                    return NotFound("No se encontró el acta activa indicada.");

                string refProyecto = !string.IsNullOrWhiteSpace(acta.FolioProyecto)
                    ? acta.FolioProyecto
                    : $"#{acta.IdProyecto}";

                bitacora.Registrar(
                    AdminAuthService.RolAdministrador,
                    ParametrosAdmin.AccionPapeleraActa,
                    $"Acta de entrega {acta.CodigoFolio} del proyecto {refProyecto} ({acta.NombreCliente ?? ParametrosAdmin.TextoSinCliente}) enviada a la papelera de reciclaje.");

                return Ok(acta);
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudo enviar el acta a la papelera: " + error.Message);
            }
        }

        [HttpPatch("actas_entrega/{id_acta:int}/restaurar")]
        public IActionResult RestaurarActaDePapelera(
            int id_acta,
            [FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                var acta = servicioActas.RestaurarDePapelera(id_acta);
                if (acta == null)
                    return NotFound("No se encontró el acta indicada en la papelera.");

                string refProyecto = !string.IsNullOrWhiteSpace(acta.FolioProyecto)
                    ? acta.FolioProyecto
                    : $"#{acta.IdProyecto}";

                bitacora.Registrar(
                    AdminAuthService.RolAdministrador,
                    ParametrosAdmin.AccionRestauracionActa,
                    $"Acta de entrega {acta.CodigoFolio} del proyecto {refProyecto} ({acta.NombreCliente ?? ParametrosAdmin.TextoSinCliente}) restaurada desde la papelera de reciclaje.");

                return Ok(acta);
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudo restaurar el acta de entrega: " + error.Message);
            }
        }

        [HttpDelete("actas_entrega/{id_acta:int}")]
        public IActionResult EliminarActaDefinitivamente(
            int id_acta,
            [FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                var eliminada = servicioActas.EliminarDefinitivamente(id_acta);
                if (eliminada == null)
                    return NotFound("No se encontró el acta indicada en la papelera.");

                string refProyecto = !string.IsNullOrWhiteSpace(eliminada.FolioProyecto)
                    ? eliminada.FolioProyecto
                    : $"#{eliminada.IdProyecto}";

                bitacora.Registrar(
                    AdminAuthService.RolAdministrador,
                    ParametrosAdmin.AccionEliminacionActa,
                    $"Eliminación definitiva del acta de entrega {eliminada.CodigoFolio} (proyecto {refProyecto}, cliente {eliminada.NombreCliente ?? ParametrosAdmin.TextoSinCliente}, receptor {eliminada.NombreReceptor}).");

                return NoContent();
            }
            catch (ArgumentException errorVal)
            {
                return BadRequest(errorVal.Message);
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudo eliminar definitivamente el acta: " + error.Message);
            }
        }
    }
}
