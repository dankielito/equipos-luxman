using System;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using LuxmanErp.Models;
using LuxmanErp.Parametros;
using LuxmanErp.Services;

namespace LuxmanErp.Controllers
{
    public class RespuestaSolicitudCreadaDTO
    {
        [JsonPropertyName("id_solicitud")]
        public int IdSolicitud { get; set; }

        [JsonPropertyName("folio")]
        public string Folio { get; set; } = "";
    }

    public class RespuestaCorreoEnviadoDTO
    {
        [JsonPropertyName("enviado")]
        public bool Enviado { get; set; }

        [JsonPropertyName("destinatario")]
        public string Destinatario { get; set; } = "";

        [JsonPropertyName("id_pdf_cotizacion")]
        public string IdPdfCotizacion { get; set; } = "";

        [JsonPropertyName("solicitud")]
        public SolicitudContacto? Solicitud { get; set; }
    }

    public class RespuestaVaciarPapeleraSolicitudesDTO
    {
        [JsonPropertyName("eliminadas")]
        public int Eliminadas { get; set; }
    }

    /// <summary>
    /// Controlador principal de solicitudes de contacto y cotización (/api/solicitudes).
    /// Contiene la inyección de dependencias y los endpoints base de listado y registro público.
    /// </summary>
    [ApiController]
    [Route("api/solicitudes")]
    public partial class SolicitudContactoController : ControllerBase
    {
        private readonly SolicitudContactoService servicio;
        private readonly ClienteService clienteService;
        private readonly ProyectoVentaService proyectoService;
        private readonly MemebreteRepository memebreteRepo;
        private readonly AdminAuthService auth;
        private readonly NotificacionCorreoService notificadorCorreo;
        private readonly BitacoraAuditoriaService bitacora;

        public SolicitudContactoController(
            SolicitudContactoService servicio,
            ClienteService clienteService,
            ProyectoVentaService proyectoService,
            MemebreteRepository memebreteRepo,
            AdminAuthService auth,
            NotificacionCorreoService notificadorCorreo,
            BitacoraAuditoriaService bitacora)
        {
            this.servicio = servicio;
            this.clienteService = clienteService;
            this.proyectoService = proyectoService;
            this.memebreteRepo = memebreteRepo;
            this.auth = auth;
            this.notificadorCorreo = notificadorCorreo;
            this.bitacora = bitacora;
        }

        // solo el panel del ingeniero (con token de sesion) puede ver los datos de los interesados
        [HttpGet]
        public IActionResult Listar([FromHeader(Name = ParametrosSolicitudes.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenValido(token))
                return Unauthorized("Sesión no válida.");

            try
            {
                return Ok(servicio.Listar());
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudieron consultar las solicitudes.");
            }
        }

        // recibe las solicitudes del asistente conversacional de la landing page
        [HttpPost]
        public IActionResult Crear([FromBody] SolicitudContactoDTO datos)
        {
            if (datos == null)
                return BadRequest("No llegaron los datos de la solicitud.");

            if (string.IsNullOrWhiteSpace(datos.Nombre) || datos.Nombre.Length > ParametrosSolicitudes.MaxLongitudNombre)
                return BadRequest("El nombre es obligatorio.");

            if (string.IsNullOrWhiteSpace(datos.Correo) || datos.Correo.Length > ParametrosSolicitudes.MaxLongitudCorreo
                || !Regex.IsMatch(datos.Correo, ParametrosSolicitudes.PatronCorreoValido))
                return BadRequest("El correo no es válido.");

            if (string.IsNullOrWhiteSpace(datos.Telefono) || datos.Telefono.Length > ParametrosSolicitudes.MaxLongitudTelefono
                || Regex.Replace(datos.Telefono, ParametrosSolicitudes.PatronNoDigitos, "").Length < ParametrosSolicitudes.MinDigitosTelefono)
                return BadRequest("El teléfono no es válido.");

            if ((datos.Empresa?.Length ?? 0) > ParametrosSolicitudes.MaxLongitudEmpresa
                || (datos.TipoEquipo?.Length ?? 0) > ParametrosSolicitudes.MaxLongitudTipoEquipo
                || (datos.Mensaje?.Length ?? 0) > ParametrosSolicitudes.MaxLongitudMensaje)
                return BadRequest("Alguno de los campos excede la longitud permitida.");

            try
            {
                var (id, folio) = servicio.Guardar(datos);

                // disparo asincrono no bloqueante: envia confirmacion al cliente + aviso interno sin retrasar el guardado
                _ = Task.Run(async () =>
                {
                    await notificadorCorreo.EnviarConfirmacionSolicitudClienteAsync(id, folio, datos);
                    await notificadorCorreo.EnviarNotificacionNuevaSolicitudAsync(id, folio, datos);
                });

                return Ok(new RespuestaSolicitudCreadaDTO
                {
                    IdSolicitud = id,
                    Folio = folio
                });
            }
            catch (Exception error)
            {
                Console.WriteLine("[SolicitudContactoController] Error al guardar solicitud: " + error);
                return StatusCode(500, "No se pudo guardar tu solicitud. Intenta de nuevo más tarde.");
            }
        }
    }
}
