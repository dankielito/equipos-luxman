using System;
using Microsoft.AspNetCore.Mvc;
using LuxmanErp.Models;
using LuxmanErp.Parametros;
using LuxmanErp.Services;

namespace LuxmanErp.Controllers
{
    /// <summary>
    /// Gestión comercial de solicitudes: marcado de atención, cambio de estado, rechazo y aprobación.
    /// </summary>
    public partial class SolicitudContactoController
    {
        [HttpPatch("{id_solicitud}/atendida")]
        public IActionResult MarcarAtendida(
            int id_solicitud,
            [FromBody] MarcarAtendidaDTO datos,
            [FromHeader(Name = ParametrosSolicitudes.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenValido(token))
                return Unauthorized("Sesión no válida.");

            try
            {
                return servicio.MarcarAtendida(id_solicitud, datos.Atendida) ? NoContent() : NotFound();
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo actualizar la solicitud.");
            }
        }

        // actualiza el estado comercial de una solicitud (PENDIENTE, APROBADA o RECHAZADA)
        [HttpPatch("{id_solicitud}/estado")]
        public IActionResult ActualizarEstado(
            int id_solicitud,
            [FromBody] ActualizarEstadoSolicitudDTO datos,
            [FromHeader(Name = ParametrosSolicitudes.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenValido(token))
                return Unauthorized("Sesión no válida.");

            if (datos == null || string.IsNullOrWhiteSpace(datos.EstadoSolicitud))
                return BadRequest("Indica el estado_solicitud requerido.");

            try
            {
                var actualizada = servicio.ActualizarEstado(id_solicitud, datos.EstadoSolicitud);
                if (actualizada == null)
                    return NotFound("No se encontró la solicitud indicada.");

                string rolActor = auth.ObtenerRolToken(token) ?? AdminAuthService.RolDirector;
                if (string.Equals(actualizada.EstadoSolicitud, ParametrosSolicitudes.EstadoAprobada, StringComparison.OrdinalIgnoreCase))
                {
                    bitacora.Registrar(
                        rolActor,
                        ParametrosSolicitudes.AccionAprobacionSolicitud,
                        $"Solicitud #{id_solicitud} ({actualizada.Empresa ?? actualizada.Nombre}) marcada como APROBADA.");
                }
                else if (string.Equals(actualizada.EstadoSolicitud, ParametrosSolicitudes.EstadoRechazada, StringComparison.OrdinalIgnoreCase))
                {
                    bitacora.Registrar(
                        rolActor,
                        ParametrosSolicitudes.AccionRechazoSolicitud,
                        $"Solicitud #{id_solicitud} ({actualizada.Empresa ?? actualizada.Nombre}) marcada como RECHAZADA.");
                }

                return Ok(actualizada);
            }
            catch (ArgumentException errorVal)
            {
                return BadRequest(errorVal.Message);
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo actualizar el estado de la solicitud.");
            }
        }

        // cambia el estado de la solicitud a RECHAZADA (siempre libre sin requerir envio previo de PDF)
        [HttpPatch("{id_solicitud}/rechazar")]
        public IActionResult Rechazar(
            int id_solicitud,
            [FromHeader(Name = ParametrosSolicitudes.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenValido(token))
                return Unauthorized("Sesión no válida.");

            try
            {
                var rechazada = servicio.ActualizarEstado(id_solicitud, ParametrosSolicitudes.EstadoRechazada);
                if (rechazada == null)
                    return NotFound("No se encontró la solicitud indicada.");

                string rolActor = auth.ObtenerRolToken(token) ?? AdminAuthService.RolDirector;
                bitacora.Registrar(
                    rolActor,
                    ParametrosSolicitudes.AccionRechazoSolicitud,
                    $"Solicitud {rechazada.Folio} ({rechazada.Empresa ?? rechazada.Nombre}) marcada como RECHAZADA.");

                return Ok(rechazada);
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo rechazar la solicitud.");
            }
        }

        // aprueba la solicitud conservando su folio LUX-YYYY-NNN (exige que correo_cotizacion_enviado sea TRUE)
        [HttpPost("{id_solicitud}/aprobar")]
        public IActionResult Aprobar(
            int id_solicitud,
            [FromBody] AprobarSolicitudDTO? datos,
            [FromHeader(Name = ParametrosSolicitudes.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenValido(token))
                return Unauthorized("Sesión no válida.");

            try
            {
                var solicitudActual = servicio.ObtenerPorId(id_solicitud);
                if (solicitudActual == null)
                    return NotFound("No se encontró la solicitud indicada.");

                if (!solicitudActual.CorreoCotizacionEnviado)
                {
                    return BadRequest(
                        "Primero debes enviar al cliente el correo con la cotización en PDF antes de aceptar el proyecto.");
                }

                var resultado = servicio.AprobarSolicitud(
                    id_solicitud,
                    datos,
                    clienteService,
                    proyectoService);

                if (resultado == null)
                    return NotFound("No se encontró la solicitud indicada.");

                string rolActor = auth.ObtenerRolToken(token) ?? AdminAuthService.RolDirector;
                string folioTexto = !string.IsNullOrWhiteSpace(resultado.Solicitud.Folio)
                    ? $" con folio {resultado.Solicitud.Folio}"
                    : "";

                bitacora.Registrar(
                    rolActor,
                    ParametrosSolicitudes.AccionAprobacionSolicitud,
                    $"Solicitud #{id_solicitud} ({resultado.Solicitud.Empresa ?? resultado.Solicitud.Nombre}) aprobada{folioTexto}.");

                return Ok(resultado);
            }
            catch (ArgumentException errorVal)
            {
                return BadRequest(errorVal.Message);
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudo aprobar la solicitud: " + error.Message);
            }
        }
    }
}
