using System;
using System.IO;
using System.Net;
using System.Net.Mail;
using System.Text;
using System.Threading.Tasks;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Envío estándar mediante SmtpClient (STARTTLS 587) y utilidades de sanitización PDF/Base64.
    /// </summary>
    public partial class NotificacionCorreoService
    {
        private static string LimpiarNombreArchivoPdf(string? nombrePropuesto, string? folioRespaldo)
        {
            string baseNombre = string.IsNullOrWhiteSpace(nombrePropuesto)
                ? $"Cotizacion_{folioRespaldo ?? "Luxman"}.pdf"
                : Path.GetFileName(nombrePropuesto.Trim());

            var sb = new StringBuilder();
            foreach (char c in baseNombre)
            {
                if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') || c == '_' || c == '-' || c == '.')
                    sb.Append(c);
                else if (c == ' ')
                    sb.Append('_');
            }

            string limpio = sb.ToString().Trim('.');
            if (string.IsNullOrWhiteSpace(limpio))
                limpio = $"Cotizacion_{folioRespaldo ?? "Luxman"}.pdf";
            if (!limpio.EndsWith(".pdf", StringComparison.OrdinalIgnoreCase))
                limpio += ".pdf";

            return limpio;
        }

        private static string ConvertirABase64ConCrlf(byte[] bytes)
        {
            return Convert.ToBase64String(bytes, Base64FormattingOptions.InsertLineBreaks)
                .Replace("\r\n", "\n")
                .Replace("\r", "\n")
                .Replace("\n", "\r\n");
        }

        private static async Task EnviarPorSmtpEstandarAsync(
            string host,
            int puerto,
            string usuario,
            string contrasena,
            string destino,
            string asunto,
            string cuerpoHtml,
            byte[]? adjuntoPdfBytes = null,
            string? nombreAdjuntoPdf = null)
        {
            using var mensaje = new MailMessage
            {
                From = new MailAddress(usuario, ParametrosCorreo.NombreRemitente),
                Subject = asunto,
                SubjectEncoding = Encoding.UTF8,
                Body = cuerpoHtml,
                BodyEncoding = Encoding.UTF8,
                IsBodyHtml = true
            };
            mensaje.To.Add(destino);

            using var flujoAdjunto = adjuntoPdfBytes != null && adjuntoPdfBytes.Length > 0
                ? new MemoryStream(adjuntoPdfBytes)
                : null;
            if (flujoAdjunto != null)
            {
                string nombrePdf = LimpiarNombreArchivoPdf(nombreAdjuntoPdf, null);
                mensaje.Attachments.Add(new Attachment(flujoAdjunto, nombrePdf, ParametrosCorreo.MimePdf));
            }

            using var cliente = new SmtpClient(host, puerto)
            {
                EnableSsl = puerto == ParametrosCorreo.PuertoStartTls || puerto == ParametrosCorreo.PuertoSslImplicito,
                Credentials = new NetworkCredential(usuario, contrasena),
                Timeout = ParametrosCorreo.TimeoutSmtpMilisegundos
            };

            await cliente.SendMailAsync(mensaje);
        }
    }
}
