using System;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Gestión comercial de solicitudes: registro de envío PDF, marcado de atención,
    /// transición de estado comercial y aprobación directa a proyecto de venta.
    /// </summary>
    public partial class SolicitudContactoService
    {
        // marca que la cotizacion en PDF ya fue enviada por correo SMTP al cliente
        public SolicitudContacto? RegistrarEnvioCorreoCotizacion(int id_solicitud, string idPdfCotizacion)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(@"
                UPDATE solicitudes_contacto
                SET correo_cotizacion_enviado = TRUE,
                    fecha_correo_cotizacion = NOW(),
                    id_pdf_cotizacion = @id_pdf
                WHERE id_solicitud = @id_solicitud;", conexion);

            comando.Parameters.AddWithValue("id_pdf", string.IsNullOrWhiteSpace(idPdfCotizacion) ? DBNull.Value : idPdfCotizacion.Trim());
            comando.Parameters.AddWithValue("id_solicitud", id_solicitud);

            if (comando.ExecuteNonQuery() == 0)
                return null;

            return ObtenerPorId(id_solicitud);
        }

        public bool MarcarAtendida(int id_solicitud, bool atendida)
        {
            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(@"
                UPDATE solicitudes_contacto
                SET atendida = @atendida,
                    estado_solicitud = CASE
                        WHEN @atendida = FALSE AND estado_solicitud <> 'APROBADA' THEN 'PENDIENTE'
                        WHEN @atendida = TRUE AND estado_solicitud = 'PENDIENTE' AND COALESCE(correo_cotizacion_enviado, FALSE) = TRUE THEN 'APROBADA'
                        ELSE estado_solicitud
                    END
                WHERE id_solicitud = @id_solicitud;", conexion);
            comando.Parameters.AddWithValue("atendida", atendida);
            comando.Parameters.AddWithValue("id_solicitud", id_solicitud);
            return comando.ExecuteNonQuery() > 0;
        }

        public SolicitudContacto? ActualizarEstado(int id_solicitud, string? nuevoEstadoTexto)
        {
            string estado = (nuevoEstadoTexto ?? "").Trim().ToUpperInvariant();
            if (estado != ParametrosSolicitudes.EstadoPendiente &&
                estado != ParametrosSolicitudes.EstadoAprobada &&
                estado != ParametrosSolicitudes.EstadoRechazada)
            {
                throw new ArgumentException("El estado_solicitud debe ser PENDIENTE, APROBADA o RECHAZADA.");
            }

            if (estado == ParametrosSolicitudes.EstadoAprobada)
            {
                var actual = ObtenerPorId(id_solicitud);
                if (actual == null) return null;
                if (!actual.CorreoCotizacionEnviado)
                {
                    throw new ArgumentException("Primero debe enviarse el correo con la cotización en PDF al cliente antes de aprobar la solicitud.");
                }
            }

            bool atendida = estado != ParametrosSolicitudes.EstadoPendiente;

            using var conexion = new NpgsqlConnection(cadenaConexion);
            conexion.Open();
            AsegurarTabla(conexion);

            using var comando = new NpgsqlCommand(@"
                UPDATE solicitudes_contacto
                SET estado_solicitud = @estado,
                    atendida = @atendida
                WHERE id_solicitud = @id_solicitud;", conexion);
            comando.Parameters.AddWithValue("estado", estado);
            comando.Parameters.AddWithValue("atendida", atendida);
            comando.Parameters.AddWithValue("id_solicitud", id_solicitud);

            if (comando.ExecuteNonQuery() == 0)
                return null;

            return ObtenerPorId(id_solicitud);
        }

        public RespuestaAprobacionSolicitudDTO? AprobarSolicitud(
            int id_solicitud,
            AprobarSolicitudDTO? datos,
            ClienteService clienteService,
            ProyectoVentaService proyectoService)
        {
            var solicitud = ObtenerPorId(id_solicitud);
            if (solicitud == null) return null;

            if (!solicitud.CorreoCotizacionEnviado)
            {
                throw new ArgumentException(
                    "Primero debe enviarse el correo con la cotización en PDF al cliente antes de aceptar el proyecto.");
            }

            string nombreCliente = !string.IsNullOrWhiteSpace(solicitud.Empresa)
                ? solicitud.Empresa.Trim()
                : solicitud.Nombre.Trim();

            string sectorNormalizado = string.IsNullOrWhiteSpace(solicitud.Sector)
                ? ParametrosSolicitudes.SectorPorDefecto
                : ClienteService.NormalizarSector(solicitud.Sector);

            var clienteVinculado = clienteService.Crear(new ClienteRequestDTO
            {
                NombreCliente = nombreCliente,
                NombreContacto = string.IsNullOrWhiteSpace(solicitud.Nombre) ? null : solicitud.Nombre.Trim(),
                Sector = sectorNormalizado,
                Telefono = solicitud.Telefono,
                Correo = solicitud.Correo
            });

            string nombreProyecto = !string.IsNullOrWhiteSpace(datos?.NombreProyecto)
                ? datos!.NombreProyecto!.Trim()
                : (!string.IsNullOrWhiteSpace(solicitud.TipoEquipo)
                    ? $"{solicitud.TipoEquipo.Trim()} — {clienteVinculado.NombreCliente}"
                    : $"Proyecto en acero inoxidable — {clienteVinculado.NombreCliente}");

            DateTime? fechaCompromiso = ParsearFechaCompromiso(datos?.FechaCompromisoEntrega)
                ?? ExtraerFechaIsoDeMensaje(solicitud.Mensaje);

            decimal montoCotizado = datos?.MontoCotizado ?? 0m;
            decimal porcentajeAnticipo = datos?.PorcentajeAnticipo ?? ParametrosSolicitudes.PorcentajeAnticipoPorDefecto;

            var proyecto = proyectoService.CrearAprobadoDesdeSolicitud(
                id_solicitud,
                clienteVinculado.IdCliente,
                clienteVinculado.NombreCliente,
                clienteVinculado.Sector,
                nombreProyecto,
                montoCotizado,
                porcentajeAnticipo,
                fechaCompromiso);

            var solicitudActualizada = ObtenerPorId(id_solicitud)!;

            return new RespuestaAprobacionSolicitudDTO
            {
                Solicitud = solicitudActualizada,
                Proyecto = proyecto
            };
        }
    }
}
