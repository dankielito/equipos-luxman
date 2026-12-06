using System;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using LuxmanErp.Parametros;
using LuxmanErp.Services;

namespace LuxmanErp.Controllers
{
    /// <summary>
    /// Seguridad de acceso (PIN del Director), bitácora de auditoría, diagnóstico de salud y respaldo JSON.
    /// </summary>
    public partial class AdminController
    {
        [HttpGet("seguridad")]
        public IActionResult ObtenerEstadoSeguridad([FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                return Ok(new EstadoSeguridadAdminDTO
                {
                    FechaActualizacionPin = configSistema.ObtenerFechaActualizacionPinDirector(),
                    LongitudPin = ParametrosAdmin.LongitudPinDirector
                });
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo consultar la configuración de seguridad.");
            }
        }

        [HttpPut("pin_director")]
        public IActionResult ActualizarPinDirector(
            [FromBody] ActualizarPinDirectorDTO datos,
            [FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            if (datos == null)
                return BadRequest("Envía los datos del nuevo PIN.");

            string nuevoPin = (datos.NuevoPin ?? "").Trim();
            string confirmarPin = (datos.ConfirmarPin ?? "").Trim();

            if (!Regex.IsMatch(nuevoPin, ParametrosAdmin.PatronPinDirector))
                return BadRequest("El nuevo PIN debe contener exactamente 5 dígitos numéricos.");

            if (!string.Equals(nuevoPin, confirmarPin, StringComparison.Ordinal))
                return BadRequest("La confirmación del PIN no coincide con el nuevo PIN capturado.");

            try
            {
                DateTime fechaAct = configSistema.ActualizarPinDirector(nuevoPin);
                auth.RevocarSesionesDirector();

                bitacora.Registrar(
                    AdminAuthService.RolAdministrador,
                    ParametrosAdmin.AccionCambioPin,
                    "Actualización del PIN de acceso de 5 dígitos del Director (Ing. Raúl Romero).");

                return Ok(new EstadoSeguridadAdminDTO
                {
                    FechaActualizacionPin = fechaAct,
                    LongitudPin = ParametrosAdmin.LongitudPinDirector
                });
            }
            catch (ArgumentException errorVal)
            {
                return BadRequest(errorVal.Message);
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo actualizar el PIN del Director.");
            }
        }

        [HttpGet("bitacora")]
        public IActionResult ListarBitacora(
            [FromQuery] string? accion,
            [FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                return Ok(bitacora.Listar(accion, limite: ParametrosAdmin.LimiteRegistrosBitacora));
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo consultar la bitácora de auditoría.");
            }
        }

        [HttpGet("salud")]
        public async Task<IActionResult> ConsultarSalud([FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                var estado = await saludRespaldo.VerificarSaludAsync();
                return Ok(estado);
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudo ejecutar el diagnóstico de salud: " + error.Message);
            }
        }

        [HttpGet("respaldo")]
        public IActionResult DescargarRespaldo([FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            try
            {
                byte[] contenido = saludRespaldo.GenerarRespaldoJsonBytes();
                DateTime ahora = MemebretePdfService.AhoraMexico();
                string nombreArchivo = $"{ParametrosAdmin.PrefijoArchivoRespaldo}{ahora:yyyyMMdd_HHmm}.json";

                bitacora.Registrar(
                    AdminAuthService.RolAdministrador,
                    ParametrosAdmin.AccionDescargaRespaldo,
                    "Descarga de respaldo JSON del sistema (clientes, proyectos_venta y solicitudes_contacto).");

                return File(contenido, ParametrosAdmin.MimeJsonRespaldo, nombreArchivo);
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudo generar el respaldo JSON: " + error.Message);
            }
        }
    }
}
