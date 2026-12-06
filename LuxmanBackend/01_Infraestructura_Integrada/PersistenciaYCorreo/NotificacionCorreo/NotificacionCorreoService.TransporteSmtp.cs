using System;
using System.IO;
using System.Net.Security;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using LuxmanErp.Infraestructura.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Cliente RFC 5321 / MIME multipart/mixed directo sobre SslStream para SSL implícito en puerto 465.
    /// </summary>
    public partial class NotificacionCorreoService
    {
        private static async Task EnviarPorSslImplicito465Async(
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
            using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(ParametrosCorreo.TimeoutSmtpSegundos));
            using var clienteTcp = new TcpClient();
            await clienteTcp.ConnectAsync(host, puerto, cts.Token);

            using var flujoSsl = new SslStream(clienteTcp.GetStream(), leaveInnerStreamOpen: false);
            await flujoSsl.AuthenticateAsClientAsync(host);

            var utf8SinBom = new UTF8Encoding(encoderShouldEmitUTF8Identifier: false);
            using var lector = new StreamReader(flujoSsl, Encoding.ASCII, detectEncodingFromByteOrderMarks: false, bufferSize: 1024, leaveOpen: true);
            using var escritor = new StreamWriter(flujoSsl, utf8SinBom, bufferSize: 1024, leaveOpen: true)
            {
                NewLine = "\r\n",
                AutoFlush = true
            };

            await EsperarRespuestaSmtpAsync(lector, 220);

            await escritor.WriteLineAsync($"EHLO {ParametrosCorreo.DominioEhlo}");
            await EsperarRespuestaSmtpAsync(lector, 250);

            await escritor.WriteLineAsync("AUTH LOGIN");
            await EsperarRespuestaSmtpAsync(lector, 334);

            await escritor.WriteLineAsync(Convert.ToBase64String(Encoding.UTF8.GetBytes(usuario)));
            await EsperarRespuestaSmtpAsync(lector, 334);

            await escritor.WriteLineAsync(Convert.ToBase64String(Encoding.UTF8.GetBytes(contrasena)));
            await EsperarRespuestaSmtpAsync(lector, 235);

            await escritor.WriteLineAsync($"MAIL FROM:<{usuario}>");
            await EsperarRespuestaSmtpAsync(lector, 250);

            await escritor.WriteLineAsync($"RCPT TO:<{destino}>");
            await EsperarRespuestaSmtpAsync(lector, 250);

            await escritor.WriteLineAsync("DATA");
            await EsperarRespuestaSmtpAsync(lector, 354);

            string asuntoCodificado = "=?UTF-8?B?" + Convert.ToBase64String(Encoding.UTF8.GetBytes(asunto)) + "?=";
            string htmlBase64 = ConvertirABase64ConCrlf(Encoding.UTF8.GetBytes(cuerpoHtml));

            var mensajeMime = new StringBuilder();
            mensajeMime.Append($"From: \"{ParametrosCorreo.NombreRemitente}\" <{usuario}>\r\n");
            mensajeMime.Append($"To: <{destino}>\r\n");
            mensajeMime.Append($"Subject: {asuntoCodificado}\r\n");
            mensajeMime.Append($"Date: {DateTimeOffset.UtcNow:R}\r\n");
            mensajeMime.Append($"Message-ID: <{Guid.NewGuid():N}@{ParametrosCorreo.DominioEhlo}>\r\n");
            mensajeMime.Append("MIME-Version: 1.0\r\n");

            if (adjuntoPdfBytes != null && adjuntoPdfBytes.Length > 0)
            {
                string frontera = $"====LuxmanMime_{Guid.NewGuid():N}====";
                string nombrePdf = LimpiarNombreArchivoPdf(nombreAdjuntoPdf, null);
                string pdfBase64 = ConvertirABase64ConCrlf(adjuntoPdfBytes);

                mensajeMime.Append($"Content-Type: multipart/mixed; boundary=\"{frontera}\"\r\n");
                mensajeMime.Append("\r\n");
                mensajeMime.Append($"--{frontera}\r\n");
                mensajeMime.Append("Content-Type: text/html; charset=UTF-8\r\n");
                mensajeMime.Append("Content-Transfer-Encoding: base64\r\n");
                mensajeMime.Append("\r\n");
                mensajeMime.Append(htmlBase64);
                mensajeMime.Append("\r\n");
                mensajeMime.Append($"--{frontera}\r\n");
                mensajeMime.Append($"Content-Type: {ParametrosCorreo.MimePdf}; name=\"{nombrePdf}\"\r\n");
                mensajeMime.Append($"Content-Disposition: attachment; filename=\"{nombrePdf}\"\r\n");
                mensajeMime.Append("Content-Transfer-Encoding: base64\r\n");
                mensajeMime.Append("\r\n");
                mensajeMime.Append(pdfBase64);
                mensajeMime.Append("\r\n");
                mensajeMime.Append($"--{frontera}--\r\n.");
            }
            else
            {
                mensajeMime.Append("Content-Type: text/html; charset=UTF-8\r\n");
                mensajeMime.Append("Content-Transfer-Encoding: base64\r\n");
                mensajeMime.Append("\r\n");
                mensajeMime.Append(htmlBase64);
                mensajeMime.Append("\r\n.");
            }

            await escritor.WriteLineAsync(mensajeMime.ToString());
            await EsperarRespuestaSmtpAsync(lector, 250);

            await escritor.WriteLineAsync("QUIT");
        }

        private static async Task EsperarRespuestaSmtpAsync(StreamReader lector, int codigoEsperado)
        {
            string? ultimaLinea = null;
            while (true)
            {
                string? linea = await lector.ReadLineAsync();
                if (linea == null)
                    throw new IOException("El servidor SMTP cerro la conexion inesperadamente.");

                ultimaLinea = linea;
                if (linea.Length < 4 || linea[3] != '-')
                    break;
            }

            if (ultimaLinea == null ||
                ultimaLinea.Length < 3 ||
                !int.TryParse(ultimaLinea.Substring(0, 3), out int codigoReal) ||
                codigoReal != codigoEsperado)
            {
                throw new InvalidOperationException($"Respuesta SMTP inesperada (esperado {codigoEsperado}): {ultimaLinea}");
            }
        }
    }
}
