using System;
using Microsoft.AspNetCore.Mvc;
using LuxmanErp.Models;
using LuxmanErp.Parametros;
using LuxmanErp.Services;

namespace LuxmanErp.Controllers
{
    /// <summary>
    /// Controlador principal de proyectos de venta y fabricación (/api/proyectos_venta).
    /// Incluye consulta activa, seguimiento público por folio, alta de proyecto y avance de etapa.
    /// </summary>
    [ApiController]
    [Route("api/proyectos_venta")]
    public partial class ProyectoVentaController : ControllerBase
    {
        private readonly ProyectoVentaService servicioProyectos;
        private readonly FacturaPdfService servicioFacturaPdf;

        public ProyectoVentaController(
            ProyectoVentaService servicioProyectos,
            FacturaPdfService servicioFacturaPdf)
        {
            this.servicioProyectos = servicioProyectos;
            this.servicioFacturaPdf = servicioFacturaPdf;
        }

        [HttpGet]
        public IActionResult Listar()
        {
            try
            {
                return Ok(servicioProyectos.Listar(eliminados: false));
            }
            catch (Exception error)
            {
                return StatusCode(500, "Error al consultar los proyectos de venta: " + error.Message);
            }
        }

        // endpoint publico sin autenticacion (consulta por folio en proyectos_venta y solicitudes_contacto)
        [HttpGet("seguimiento/{folio?}")]
        public IActionResult SeguimientoPublico(string? folio)
        {
            if (string.IsNullOrEmpty(folio) ||
                folio.Length != ParametrosProyectoVenta.LongitudFolioEstricto ||
                !ParametrosProyectoVenta.RegexFolioEstricto.IsMatch(folio))
            {
                return BadRequest("Formato de folio inválido");
            }

            try
            {
                var info = servicioProyectos.ObtenerSeguimientoPublico(folio);
                if (info == null)
                    return NotFound("No se encontró ninguna solicitud ni pedido registrado con ese folio.");
                return Ok(info);
            }
            catch (ArgumentException errorFormato)
            {
                return BadRequest(errorFormato.Message);
            }
            catch (Exception)
            {
                return StatusCode(500, "No se pudo consultar el seguimiento del proyecto.");
            }
        }

        [HttpPost]
        public IActionResult Crear([FromBody] ProyectoVentaRequestDTO datos)
        {
            if (datos == null)
                return BadRequest("No se recibieron los datos del proyecto.");

            try
            {
                var creado = servicioProyectos.Crear(datos);
                return Ok(creado);
            }
            catch (ArgumentException errorValidacion)
            {
                return BadRequest(errorValidacion.Message);
            }
            catch (Exception error)
            {
                return StatusCode(500, "Error al crear el proyecto: " + error.Message);
            }
        }

        [HttpPatch("{id_proyecto}/etapa")]
        public IActionResult ActualizarEtapa(int id_proyecto, [FromBody] ActualizarEtapaProyectoDTO datos)
        {
            if (datos == null)
                return BadRequest("No se recibió la etapa de fabricación.");

            try
            {
                var actualizado = servicioProyectos.ActualizarEtapa(id_proyecto, datos.EtapaFabricacion);
                if (actualizado == null)
                    return NotFound("No se encontró el proyecto especificado.");
                return Ok(actualizado);
            }
            catch (ArgumentException errorValidacion)
            {
                return BadRequest(errorValidacion.Message);
            }
            catch (Exception error)
            {
                return StatusCode(500, "Error al actualizar la etapa de fabricación: " + error.Message);
            }
        }
    }
}
