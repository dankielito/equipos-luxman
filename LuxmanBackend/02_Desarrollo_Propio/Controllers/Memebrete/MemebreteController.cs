using System;
using System.Linq;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using LuxmanErp.Models;
using LuxmanErp.Parametros;
using LuxmanErp.Services;

namespace LuxmanErp.Controllers
{
    public class RespuestaMensajeDTO
    {
        [JsonPropertyName("mensaje")]
        public string Mensaje { get; set; } = "";
    }

    public class RespuestaRestaurarMemebreteDTO
    {
        [JsonPropertyName("mensaje")]
        public string Mensaje { get; set; } = "";

        [JsonPropertyName("numero_folio")]
        public int NumeroFolio { get; set; }
    }

    /// <summary>
    /// Controlador principal del asistente conversacional de cotizaciones con membrete PDF (/api/memebretes).
    /// Procesa texto nuevo o correcciones y genera el documento PDF almacenado en MongoDB.
    /// </summary>
    [ApiController]
    [Route("api/memebretes")]
    public partial class MemebreteController : ControllerBase
    {
        private readonly MemebretePdfService servicioPdf;
        private readonly MemebreteRepository repositorio;

        public MemebreteController(MemebretePdfService servicioPdf, MemebreteRepository repositorio)
        {
            this.servicioPdf = servicioPdf;
            this.repositorio = repositorio;
        }

        // Recibe el mensaje del chat, revisa si es corrección o texto nuevo y arma el pdf con el menor folio libre
        [HttpPost("procesar")]
        public async Task<IActionResult> Procesar([FromBody] PeticionMemebrete peticion)
        {
            if (peticion == null || string.IsNullOrWhiteSpace(peticion.Mensaje))
                return BadRequest("Escribe el texto de la cotización.");

            try
            {
                string textoFinal = peticion.Mensaje;
                string respuestaChat = ParametrosMemebrete.MensajeRespuestaNuevaCotizacion;
                bool fueCorregido = false;

                if (TextoCotizacionParser.EsCorreccion(peticion.Mensaje))
                {
                    if (string.IsNullOrWhiteSpace(peticion.IdDocumentoActual))
                        return BadRequest("Primero genera un PDF para poder corregirlo.");

                    var docAnterior = await repositorio.ObtenerAsync(peticion.IdDocumentoActual);
                    if (docAnterior == null)
                        return NotFound("No encontré el documento a corregir.");

                    string baseTexto = (!string.IsNullOrWhiteSpace(peticion.NombreCliente) || peticion.Atencion != null)
                        ? TextoCotizacionParser.SincronizarEncabezado(docAnterior.TextoOriginal, peticion.NombreCliente, peticion.Atencion)
                        : docAnterior.TextoOriginal;

                    var resultadoCorreccion = TextoCotizacionParser.AplicarCorreccion(baseTexto, peticion.Mensaje);
                    if (!resultadoCorreccion.Aplicada)
                        return UnprocessableEntity(resultadoCorreccion.Mensaje);

                    textoFinal = resultadoCorreccion.TextoNuevo;
                    respuestaChat = resultadoCorreccion.Mensaje;
                    fueCorregido = true;
                }
                else
                {
                    textoFinal = TextoCotizacionParser.ComponerTextoCanonico(
                        peticion.Mensaje,
                        peticion.NombreCliente,
                        peticion.Atencion);
                }

                int folioDisponible = await repositorio.ObtenerMenorFolioDisponibleAsync();
                var datosTexto = TextoCotizacionParser.Parsear(textoFinal);
                DateTime fechaActual = MemebretePdfService.AhoraMexico();
                byte[] bytesPdf = servicioPdf.Generar(datosTexto, fechaActual, folioDisponible);

                var docGuardado = await repositorio.GuardarAsync(new MemebretePdf
                {
                    NumeroFolio = folioDisponible,
                    FechaCreacion = DateTime.UtcNow,
                    NombreCliente = datosTexto.NombreCliente,
                    ArchivoPdf = bytesPdf,
                    TextoOriginal = textoFinal
                });

                return Ok(new RespuestaMemebreteDTO
                {
                    IdDocumento = docGuardado.IdDocumento,
                    NumeroFolio = docGuardado.NumeroFolio,
                    NombreCliente = docGuardado.NombreCliente,
                    FechaCreacion = docGuardado.FechaCreacion,
                    NombreArchivo = ArmarNombreArchivo(docGuardado.NumeroFolio, docGuardado.NombreCliente, fechaActual),
                    Corregido = fueCorregido,
                    Mensaje = $"{respuestaChat} (Folio {ParametrosMemebrete.PrefijoFolioMemebrete}{docGuardado.NumeroFolio:D5})"
                });
            }
            catch (Exception error)
            {
                return StatusCode(500, "Error al generar el PDF: " + error.Message);
            }
        }

        private static string ArmarNombreArchivo(int folio, string cliente, DateTime fecha)
        {
            string limpio = new string(cliente.Where(c => char.IsLetterOrDigit(c) || c == ' ').ToArray())
                .Trim().Replace(' ', '_');
            if (limpio.Length == 0) limpio = ParametrosMemebrete.NombreClientePorDefecto;
            return $"{ParametrosMemebrete.PrefijoArchivoCotizacion}{Math.Max(1, folio):D5}_{limpio}_{fecha:yyyyMMdd}.pdf";
        }
    }
}
