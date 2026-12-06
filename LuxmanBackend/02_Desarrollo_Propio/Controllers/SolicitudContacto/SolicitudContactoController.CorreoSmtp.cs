using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using LuxmanErp.Models;
using LuxmanErp.Parametros;
using LuxmanErp.Services;

namespace LuxmanErp.Controllers
{
    /// <summary>
    /// Envío de correo HTML por SMTP al cliente adjuntando la cotización en PDF
    /// (desde MongoDB o desde un archivo subido en el formulario multipart).
    /// </summary>
    public partial class SolicitudContactoController
    {
        // envia correo HTML al cliente adjuntando obligatoriamente la cotizacion PDF (desde MongoDB o archivo subido)
        [HttpPost("{id}/enviar-correo")]
        [Consumes(ParametrosSolicitudes.MimeMultipartFormulario)]
        [RequestSizeLimit(ParametrosSolicitudes.LimiteMultipartCorreoBytes)]
        [RequestFormLimits(MultipartBodyLengthLimit = ParametrosSolicitudes.LimiteMultipartCorreoBytes)]
        public async Task<IActionResult> EnviarCorreoCliente(
            int id,
            [FromForm] EnviarCorreoSolicitudFormDTO? datos,
            [FromHeader(Name = ParametrosSolicitudes.HeaderTokenAdmin)] string? token)
        {
            if (!auth.TokenValido(token))
                return Unauthorized("Sesión no válida.");

            string? asuntoRecibido = datos?.Asunto;
            string? mensajeRecibido = datos?.Mensaje;
            string? cuerpoRecibido = datos?.Cuerpo;
            string? idMembreteRecibido = datos?.IdMembrete;
            IFormFile? archivoPdfRecibido = datos?.ArchivoPdf;

            if (Request.HasFormContentType &&
                string.IsNullOrWhiteSpace(asuntoRecibido) &&
                string.IsNullOrWhiteSpace(mensajeRecibido) &&
                archivoPdfRecibido == null)
            {
                var formulario = await Request.ReadFormAsync();
                asuntoRecibido = formulario["asunto"].ToString();
                mensajeRecibido = formulario["mensaje"].ToString();
                cuerpoRecibido = formulario["cuerpo"].ToString();
                idMembreteRecibido = formulario["id_membrete"].ToString();
                archivoPdfRecibido = formulario.Files.GetFile("archivo_pdf")
                    ?? (formulario.Files.Count > 0 ? formulario.Files[0] : null);
            }

            string asuntoLimpio = (asuntoRecibido ?? "").Trim();
            string mensajeLimpio = !string.IsNullOrWhiteSpace(mensajeRecibido)
                ? mensajeRecibido.Trim()
                : (cuerpoRecibido ?? "").Trim();

            if (string.IsNullOrWhiteSpace(asuntoLimpio) || asuntoLimpio.Length > ParametrosSolicitudes.MaxLongitudAsuntoCorreo)
                return BadRequest("El asunto del correo es obligatorio (máximo 200 caracteres).");

            if (string.IsNullOrWhiteSpace(mensajeLimpio) || mensajeLimpio.Length > ParametrosSolicitudes.MaxLongitudMensajeCorreo)
                return BadRequest("Escribe el mensaje para el cliente antes de enviar el correo.");

            bool tieneIdMembrete = !string.IsNullOrWhiteSpace(idMembreteRecibido);
            bool tieneArchivoSubido = archivoPdfRecibido != null && archivoPdfRecibido.Length > 0;

            if (!tieneIdMembrete && !tieneArchivoSubido)
            {
                return BadRequest(
                    "Es obligatorio adjuntar la cotización en PDF (seleccionando del Historial de Membretes o subiendo un archivo .pdf).");
            }

            try
            {
                var solicitud = servicio.ObtenerPorId(id);
                if (solicitud == null)
                    return NotFound("No existe la solicitud indicada.");

                byte[] bytesPdf;
                string idPdfFinal;
                string nombreAdjuntoPdf;

                if (tieneArchivoSubido)
                {
                    if (archivoPdfRecibido!.Length > ParametrosSolicitudes.TamanoMaximoPdfBytes)
                        return BadRequest("El archivo PDF supera el tamaño máximo permitido de 12 MB.");

                    await using (var ms = new MemoryStream())
                    {
                        await archivoPdfRecibido.CopyToAsync(ms);
                        bytesPdf = ms.ToArray();
                    }

                    // validacion real de cabecera binaria %PDF-
                    if (bytesPdf.Length < ParametrosSolicitudes.LongitudMinimaCabeceraPdf ||
                        bytesPdf[0] != ParametrosSolicitudes.PrefijoBinarioPdf0 ||
                        bytesPdf[1] != ParametrosSolicitudes.PrefijoBinarioPdf1 ||
                        bytesPdf[2] != ParametrosSolicitudes.PrefijoBinarioPdf2 ||
                        bytesPdf[3] != ParametrosSolicitudes.PrefijoBinarioPdf3)
                    {
                        return BadRequest("El archivo seleccionado no es un documento PDF válido.");
                    }

                    int folioMembrete = await memebreteRepo.ObtenerMenorFolioDisponibleAsync();
                    string nombreClienteDoc = !string.IsNullOrWhiteSpace(solicitud.Empresa)
                        ? solicitud.Empresa.Trim()
                        : solicitud.Nombre.Trim();

                    var docGuardado = await memebreteRepo.GuardarAsync(new MemebretePdf
                    {
                        NumeroFolio = folioMembrete,
                        FechaCreacion = DateTime.UtcNow,
                        NombreCliente = nombreClienteDoc,
                        ArchivoPdf = bytesPdf,
                        TextoOriginal = $"Cotización PDF subida desde equipo para solicitud {solicitud.Folio} — {nombreClienteDoc}"
                    });

                    idPdfFinal = docGuardado.IdDocumento ?? "";
                    nombreAdjuntoPdf = $"Cotizacion_{solicitud.Folio}.pdf";
                }
                else
                {
                    var docMongo = await memebreteRepo.ObtenerAsync(idMembreteRecibido!.Trim());
                    if (docMongo == null || docMongo.ArchivoPdf == null || docMongo.ArchivoPdf.Length == 0)
                    {
                        return BadRequest("No se encontró el PDF seleccionado en el Historial de Membretes de MongoDB.");
                    }

                    bytesPdf = docMongo.ArchivoPdf;
                    idPdfFinal = docMongo.IdDocumento ?? idMembreteRecibido.Trim();
                    nombreAdjuntoPdf = $"Cotizacion_{solicitud.Folio}_MEM-{Math.Max(1, docMongo.NumeroFolio):D5}.pdf";
                }

                await notificadorCorreo.EnviarCorreoClienteSolicitudAsync(
                    solicitud,
                    asuntoLimpio,
                    mensajeLimpio,
                    bytesPdf,
                    nombreAdjuntoPdf);

                var solicitudActualizada = servicio.RegistrarEnvioCorreoCotizacion(id, idPdfFinal) ?? solicitud;

                string rolActor = auth.ObtenerRolToken(token) ?? AdminAuthService.RolDirector;
                bitacora.Registrar(
                    rolActor,
                    ParametrosSolicitudes.AccionEnvioCotizacion,
                    $"Correo con cotización PDF enviado a {solicitud.Correo} para la solicitud {solicitud.Folio}.");

                return Ok(new RespuestaCorreoEnviadoDTO
                {
                    Enviado = true,
                    Destinatario = solicitud.Correo,
                    IdPdfCotizacion = idPdfFinal,
                    Solicitud = solicitudActualizada
                });
            }
            catch (FormatException)
            {
                return BadRequest("El identificador del documento PDF en MongoDB no es válido.");
            }
            catch (ArgumentException errorVal)
            {
                return BadRequest(errorVal.Message);
            }
            catch (InvalidOperationException errorConfig)
            {
                return StatusCode(500, errorConfig.Message);
            }
            catch (Exception error)
            {
                return StatusCode(500, "No se pudo enviar el correo por SMTP: " + error.Message);
            }
        }
    }
}
