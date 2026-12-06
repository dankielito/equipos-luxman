using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using LuxmanErp.Parametros;

namespace LuxmanErp.Controllers
{
    /// <summary>
    /// Consulta de historial, descarga de documentos PDF y gestión de papelera en MongoDB.
    /// </summary>
    public partial class MemebreteController
    {
        [HttpGet]
        public async Task<IActionResult> Historial()
        {
            try
            {
                return Ok(await repositorio.ListarAsync());
            }
            catch (Exception error)
            {
                return StatusCode(500, "Error al consultar el historial: " + error.Message);
            }
        }

        [HttpGet("{id_documento}/pdf")]
        public async Task<IActionResult> ObtenerPdf(string id_documento, [FromQuery] bool descargar = false)
        {
            try
            {
                var documento = await repositorio.ObtenerAsync(id_documento);
                if (documento == null) return NotFound("No existe ese documento.");

                string nombre = ArmarNombreArchivo(
                    Math.Max(1, documento.NumeroFolio),
                    documento.NombreCliente,
                    documento.FechaCreacion.ToLocalTime());
                return descargar
                    ? File(documento.ArchivoPdf, ParametrosMemebrete.MimePdf, nombre)
                    : File(documento.ArchivoPdf, ParametrosMemebrete.MimePdf);
            }
            catch (FormatException)
            {
                return NotFound("Identificador inválido.");
            }
            catch (Exception error)
            {
                return StatusCode(500, "Error al obtener el PDF: " + error.Message);
            }
        }

        [HttpDelete("{id_documento}")]
        public async Task<IActionResult> MoverAPapelera(string id_documento)
        {
            try
            {
                bool exito = await repositorio.MoverAPapeleraAsync(id_documento);
                if (!exito) return NotFound("No se encontró el documento especificado.");
                return Ok(new RespuestaMensajeDTO { Mensaje = ParametrosMemebrete.MensajeMovidoPapelera });
            }
            catch (Exception error)
            {
                return StatusCode(500, "Error al mover a la papelera: " + error.Message);
            }
        }

        [HttpGet("papelera")]
        public async Task<IActionResult> ListarPapelera()
        {
            try
            {
                return Ok(await repositorio.ListarPapeleraAsync());
            }
            catch (Exception error)
            {
                return StatusCode(500, "Error al consultar la papelera: " + error.Message);
            }
        }

        [HttpPost("{id_documento}/restaurar")]
        public async Task<IActionResult> Restaurar(string id_documento)
        {
            try
            {
                var (exito, folioAsignado, reasignado) = await repositorio.RestaurarAsync(id_documento, servicioPdf);
                if (!exito) return NotFound("No se encontró el documento especificado en la papelera.");

                string msg = reasignado
                    ? $"Cotización restaurada con el nuevo folio disponible {ParametrosMemebrete.PrefijoFolioMemebrete}{folioAsignado:D5}."
                    : $"Cotización {ParametrosMemebrete.PrefijoFolioMemebrete}{folioAsignado:D5} restaurada exitosamente.";

                return Ok(new RespuestaRestaurarMemebreteDTO
                {
                    Mensaje = msg,
                    NumeroFolio = folioAsignado
                });
            }
            catch (Exception error)
            {
                return StatusCode(500, "Error al restaurar la cotización: " + error.Message);
            }
        }

        [HttpDelete("{id_documento}/permanente")]
        public async Task<IActionResult> EliminarPermanente(string id_documento)
        {
            try
            {
                bool exito = await repositorio.EliminarPermanenteAsync(id_documento);
                if (!exito) return NotFound("No se encontró el documento a eliminar.");
                return Ok(new RespuestaMensajeDTO { Mensaje = ParametrosMemebrete.MensajeEliminadoPermanente });
            }
            catch (Exception error)
            {
                return StatusCode(500, "Error al eliminar la cotización: " + error.Message);
            }
        }
    }
}
