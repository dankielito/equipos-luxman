using System;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using LuxmanErp.Parametros;
using LuxmanErp.Services;

namespace LuxmanErp.Controllers
{
    public class LoginSistemaAdminDTO
    {
        [JsonPropertyName("contrasena")]
        public string? Contrasena { get; set; }
    }

    public class RespuestaLoginAdminDTO
    {
        [JsonPropertyName("token")]
        public string Token { get; set; } = "";
    }

    public class ActualizarPinDirectorDTO
    {
        [JsonPropertyName("nuevo_pin")]
        public string? NuevoPin { get; set; }

        [JsonPropertyName("confirmar_pin")]
        public string? ConfirmarPin { get; set; }
    }

    public class EstadoSeguridadAdminDTO
    {
        [JsonPropertyName("fecha_actualizacion_pin")]
        public DateTime? FechaActualizacionPin { get; set; }

        [JsonPropertyName("longitud_pin")]
        public int LongitudPin { get; set; } = ParametrosAdmin.LongitudPinDirector;
    }

    // endpoints exclusivos del Panel de Administrador (/admin — Equipo Linuxeros)
    // nota de seguridad: NO existe ningun endpoint para modificar ADMIN_PASSWORD (solo por variable de entorno en servidor)
    [ApiController]
    [Route("api/admin")]
    public partial class AdminController : ControllerBase
    {
        private readonly AdminAuthService auth;
        private readonly ConfiguracionSistemaService configSistema;
        private readonly CatalogoImagenService catalogoService;
        private readonly BitacoraAuditoriaService bitacora;
        private readonly SaludRespaldoService saludRespaldo;
        private readonly ActaEntregaService servicioActas;
        private readonly ActaEntregaPdfService servicioActasPdf;

        public AdminController(
            AdminAuthService auth,
            ConfiguracionSistemaService configSistema,
            CatalogoImagenService catalogoService,
            BitacoraAuditoriaService bitacora,
            SaludRespaldoService saludRespaldo,
            ActaEntregaService servicioActas,
            ActaEntregaPdfService servicioActasPdf)
        {
            this.auth = auth;
            this.configSistema = configSistema;
            this.catalogoService = catalogoService;
            this.bitacora = bitacora;
            this.saludRespaldo = saludRespaldo;
            this.servicioActas = servicioActas;
            this.servicioActasPdf = servicioActasPdf;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginSistemaAdminDTO datos)
        {
            string? token = auth.IniciarSesionAdmin(datos?.Contrasena);
            if (token == null)
            {
                await Task.Delay(ParametrosAdmin.RetardoLoginFallidoMs);
                return Unauthorized("Contraseña de administrador incorrecta.");
            }

            bitacora.Registrar(
                AdminAuthService.RolAdministrador,
                ParametrosAdmin.AccionInicioSesion,
                "Inicio de sesión exitoso en el Panel de Administrador (/admin) — Equipo Linuxeros.");

            return Ok(new RespuestaLoginAdminDTO { Token = token });
        }

        [HttpPost("logout")]
        public IActionResult Logout([FromHeader(Name = ParametrosAdmin.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenEsAdmin(token))
                return Unauthorized("Sesión de administrador no válida.");

            auth.CerrarSesion(token);
            return NoContent();
        }
    }
}
