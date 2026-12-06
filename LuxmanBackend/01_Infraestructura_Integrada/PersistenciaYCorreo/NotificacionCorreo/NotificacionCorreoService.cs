using System;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using LuxmanErp.Infraestructura.Parametros;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Servicio de notificaciones automáticas y envío comercial por correo SMTP
    /// (compatible con SSL implícito puerto 465 de Hostinger y STARTTLS 587).
    /// </summary>
    public partial class NotificacionCorreoService
    {
        private readonly IConfiguration configuracion;

        public NotificacionCorreoService(IConfiguration configuracion)
        {
            this.configuracion = configuracion;
        }

        private string? LeerVariable(string clave)
        {
            string? valorEnv = Environment.GetEnvironmentVariable(clave);
            if (!string.IsNullOrWhiteSpace(valorEnv)) return valorEnv.Trim();
            string? valorConf = configuracion[clave];
            return string.IsNullOrWhiteSpace(valorConf) ? null : valorConf.Trim();
        }

        public async Task EnviarNotificacionNuevaSolicitudAsync(int idSolicitud, string folio, SolicitudContactoDTO datos)
        {
            try
            {
                string host = LeerVariable(ParametrosCorreo.EnvSmtpHost) ?? ParametrosCorreo.HostSmtpPorDefecto;
                int puerto = int.TryParse(LeerVariable(ParametrosCorreo.EnvSmtpPort), out int p) && p > 0
                    ? p
                    : ParametrosCorreo.PuertoSslImplicito;
                string? usuario = LeerVariable(ParametrosCorreo.EnvSmtpUser);
                string? contrasena = LeerVariable(ParametrosCorreo.EnvSmtpPass);
                string destino = LeerVariable(ParametrosCorreo.EnvSmtpDestino) ?? usuario ?? ParametrosCorreo.CorreoDestinoPorDefecto;
                string appBaseUrl = (LeerVariable(ParametrosCorreo.EnvAppBaseUrl) ?? ParametrosCorreo.UrlPortalPorDefecto).TrimEnd('/');

                if (string.IsNullOrWhiteSpace(usuario) || string.IsNullOrWhiteSpace(contrasena))
                {
                    Console.WriteLine(
                        $"[SMTP Aviso] Credenciales SMTP_USER / SMTP_PASS no configuradas en el entorno. " +
                        $"La solicitud {folio} (#{idSolicitud}) se guardo en PostgreSQL sin enviar correo interno.");
                    return;
                }

                string urlDirectivo = $"{appBaseUrl}/directivo";
                string asunto = $"Nueva Solicitud {folio} • {datos.Empresa ?? datos.Nombre} — Luxman ERP";
                string cuerpoHtml = ConstruirHtmlCorreo(idSolicitud, folio, datos, urlDirectivo);

                if (puerto == ParametrosCorreo.PuertoSslImplicito)
                {
                    await EnviarPorSslImplicito465Async(host, puerto, usuario, contrasena, destino, asunto, cuerpoHtml);
                }
                else
                {
                    await EnviarPorSmtpEstandarAsync(host, puerto, usuario, contrasena, destino, asunto, cuerpoHtml);
                }

                Console.WriteLine($"[SMTP OK] Notificacion interna de solicitud {folio} (#{idSolicitud}) enviada a {destino}.");
            }
            catch (Exception error)
            {
                Console.WriteLine(
                    $"[SMTP Advertencia] No se pudo enviar la notificacion interna de la solicitud {folio} (#{idSolicitud}): {error.Message}");
            }
        }

        // envia automaticamente al correo del cliente la confirmacion de su solicitud con su folio unico LUX-YYYY-NNN
        public async Task EnviarConfirmacionSolicitudClienteAsync(int idSolicitud, string folio, SolicitudContactoDTO datos)
        {
            try
            {
                string? destinoCliente = datos.Correo?.Trim();
                if (string.IsNullOrWhiteSpace(destinoCliente))
                    return;

                string host = LeerVariable(ParametrosCorreo.EnvSmtpHost) ?? ParametrosCorreo.HostSmtpPorDefecto;
                int puerto = int.TryParse(LeerVariable(ParametrosCorreo.EnvSmtpPort), out int p) && p > 0
                    ? p
                    : ParametrosCorreo.PuertoSslImplicito;
                string? usuario = LeerVariable(ParametrosCorreo.EnvSmtpUser);
                string? contrasena = LeerVariable(ParametrosCorreo.EnvSmtpPass);
                string appBaseUrl = (LeerVariable(ParametrosCorreo.EnvAppBaseUrl) ?? ParametrosCorreo.UrlPortalPorDefecto).TrimEnd('/');

                if (string.IsNullOrWhiteSpace(usuario) || string.IsNullOrWhiteSpace(contrasena))
                {
                    Console.WriteLine(
                        $"[SMTP Aviso] Credenciales SMTP_USER / SMTP_PASS no configuradas. " +
                        $"No se envio confirmacion al cliente para el folio {folio} (#{idSolicitud}).");
                    return;
                }

                string asunto = $"Confirmación de Solicitud {folio} — Equipos Inoxidables Luxman";
                string cuerpoHtml = ConstruirHtmlConfirmacionAutomaticaCliente(folio, datos, appBaseUrl);

                if (puerto == ParametrosCorreo.PuertoSslImplicito)
                {
                    await EnviarPorSslImplicito465Async(host, puerto, usuario, contrasena, destinoCliente, asunto, cuerpoHtml);
                }
                else
                {
                    await EnviarPorSmtpEstandarAsync(host, puerto, usuario, contrasena, destinoCliente, asunto, cuerpoHtml);
                }

                Console.WriteLine($"[SMTP OK] Confirmacion automatica con folio {folio} enviada al cliente {destinoCliente}.");
            }
            catch (Exception error)
            {
                Console.WriteLine(
                    $"[SMTP Advertencia] No se pudo enviar correo de confirmacion al cliente para el folio {folio} (#{idSolicitud}): {error.Message}");
            }
        }

        // envia un correo profesional HTML redactado por el Ing. Raul directamente al cliente de una solicitud,
        // adjuntando los bytes reales del PDF de cotizacion y la firma institucional de Equipos Inoxidables Luxman
        public async Task EnviarCorreoClienteSolicitudAsync(
            SolicitudContacto solicitud,
            string asunto,
            string cuerpoRedactado,
            byte[] adjuntoPdfBytes,
            string nombreAdjuntoPdf)
        {
            string host = LeerVariable(ParametrosCorreo.EnvSmtpHost) ?? ParametrosCorreo.HostSmtpPorDefecto;
            int puerto = int.TryParse(LeerVariable(ParametrosCorreo.EnvSmtpPort), out int p) && p > 0
                ? p
                : ParametrosCorreo.PuertoSslImplicito;
            string? usuario = LeerVariable(ParametrosCorreo.EnvSmtpUser);
            string? contrasena = LeerVariable(ParametrosCorreo.EnvSmtpPass);

            if (string.IsNullOrWhiteSpace(usuario) || string.IsNullOrWhiteSpace(contrasena))
            {
                throw new InvalidOperationException(
                    "Las credenciales SMTP (SMTP_USER / SMTP_PASS) no están configuradas en el servidor.");
            }

            string destinoCliente = (solicitud.Correo ?? "").Trim();
            if (string.IsNullOrWhiteSpace(destinoCliente))
            {
                throw new ArgumentException("La solicitud no cuenta con un correo electrónico válido.");
            }

            if (adjuntoPdfBytes == null || adjuntoPdfBytes.Length == 0)
            {
                throw new ArgumentException("Es obligatorio adjuntar los bytes reales del PDF de cotización.");
            }

            string nombrePdfSeguro = LimpiarNombreArchivoPdf(nombreAdjuntoPdf, solicitud.Folio);
            string asuntoLimpio = asunto.Trim();
            string cuerpoHtml = ConstruirHtmlCorreoCliente(solicitud, asuntoLimpio, cuerpoRedactado);

            if (puerto == ParametrosCorreo.PuertoSslImplicito)
            {
                await EnviarPorSslImplicito465Async(
                    host, puerto, usuario, contrasena, destinoCliente, asuntoLimpio, cuerpoHtml, adjuntoPdfBytes, nombrePdfSeguro);
            }
            else
            {
                await EnviarPorSmtpEstandarAsync(
                    host, puerto, usuario, contrasena, destinoCliente, asuntoLimpio, cuerpoHtml, adjuntoPdfBytes, nombrePdfSeguro);
            }

            Console.WriteLine(
                $"[SMTP OK] Correo comercial con PDF adjunto ({nombrePdfSeguro}) de solicitud #{solicitud.IdSolicitud} enviado a {destinoCliente}.");
        }
    }
}
