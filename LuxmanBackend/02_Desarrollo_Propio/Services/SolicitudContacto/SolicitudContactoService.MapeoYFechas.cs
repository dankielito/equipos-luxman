using System;
using System.Globalization;
using System.Text.RegularExpressions;
using Npgsql;
using LuxmanErp.Models;
using LuxmanErp.Parametros;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Mapeo desde NpgsqlDataReader hacia SolicitudContacto y utilidades de fechas ISO.
    /// </summary>
    public partial class SolicitudContactoService
    {
        private static DateTime? ParsearFechaCompromiso(string? fechaIso)
        {
            if (string.IsNullOrWhiteSpace(fechaIso)) return null;
            if (DateTime.TryParseExact(
                    fechaIso.Trim(),
                    "yyyy-MM-dd",
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None,
                    out DateTime dt))
            {
                return dt.Date;
            }
            return null;
        }

        private static DateTime? ExtraerFechaIsoDeMensaje(string? mensaje)
        {
            if (string.IsNullOrWhiteSpace(mensaje)) return null;
            var match = Regex.Match(mensaje, ParametrosSolicitudes.PatronFechaIsoEnMensaje);
            if (match.Success &&
                DateTime.TryParseExact(
                    match.Groups[1].Value,
                    "yyyy-MM-dd",
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None,
                    out DateTime dt))
            {
                return dt.Date;
            }
            return null;
        }

        private static SolicitudContacto Mapear(NpgsqlDataReader lector)
        {
            int idSol = lector.GetInt32(0);
            DateTime fechaSol = lector.GetDateTime(9);

            string? folioSolicitud = !lector.IsDBNull(14) ? lector.GetString(14).Trim() : null;
            string? folioProyExacto = !lector.IsDBNull(15) ? lector.GetString(15).Trim() : null;
            bool cotizacionEnviada = !lector.IsDBNull(16) && lector.GetBoolean(16);

            DateTimeOffset? fechaCorreoCotizacion = null;
            if (!lector.IsDBNull(17))
            {
                object valorFecha = lector.GetValue(17);
                if (valorFecha is DateTimeOffset dto)
                    fechaCorreoCotizacion = dto;
                else if (valorFecha is DateTime dt)
                    fechaCorreoCotizacion = new DateTimeOffset(DateTime.SpecifyKind(dt, DateTimeKind.Utc));
            }

            string? idPdfCotizacion = !lector.IsDBNull(18) ? lector.GetString(18).Trim() : null;
            bool eliminada = lector.FieldCount > 19 && !lector.IsDBNull(19) && lector.GetBoolean(19);

            DateTimeOffset? fechaEliminacion = null;
            if (lector.FieldCount > 20 && !lector.IsDBNull(20))
            {
                object valorElim = lector.GetValue(20);
                if (valorElim is DateTimeOffset dtoElim)
                    fechaEliminacion = dtoElim;
                else if (valorElim is DateTime dtElim)
                    fechaEliminacion = new DateTimeOffset(DateTime.SpecifyKind(dtElim, DateTimeKind.Utc));
            }

            string? folioProy = null;
            int? idProy = lector.IsDBNull(11) ? null : lector.GetInt32(11);
            if (idProy.HasValue)
            {
                if (!string.IsNullOrWhiteSpace(folioProyExacto))
                {
                    folioProy = folioProyExacto.ToUpperInvariant();
                }
                else
                {
                    int numFolio = lector.IsDBNull(12) ? idProy.Value : lector.GetInt32(12);
                    DateTime fechaProy = lector.IsDBNull(13) ? fechaSol : lector.GetDateTime(13);
                    folioProy = ProyectoVentaService.FormatearCodigoFolio(numFolio, fechaProy);
                }
            }

            string folioUnificado = !string.IsNullOrWhiteSpace(folioSolicitud)
                ? folioSolicitud.ToUpperInvariant()
                : (!string.IsNullOrWhiteSpace(folioProy)
                    ? folioProy!
                    : ProyectoVentaService.FormatearCodigoFolio(idSol, fechaSol));

            string estado = lector.IsDBNull(10) ? ParametrosSolicitudes.EstadoPendiente : lector.GetString(10);
            if (idProy.HasValue && estado == ParametrosSolicitudes.EstadoPendiente)
            {
                estado = ParametrosSolicitudes.EstadoAprobada;
            }

            return new SolicitudContacto
            {
                IdSolicitud = idSol,
                Folio = folioUnificado,
                Nombre = lector.GetString(1),
                Empresa = lector.IsDBNull(2) ? null : lector.GetString(2),
                Correo = lector.GetString(3),
                Telefono = lector.GetString(4),
                Sector = lector.IsDBNull(5) ? null : lector.GetString(5),
                TipoEquipo = lector.IsDBNull(6) ? null : lector.GetString(6),
                Mensaje = lector.IsDBNull(7) ? null : lector.GetString(7),
                Atendida = !lector.IsDBNull(8) && lector.GetBoolean(8),
                Eliminada = eliminada,
                FechaEliminacion = fechaEliminacion,
                FechaCreacion = fechaSol,
                EstadoSolicitud = estado,
                CorreoCotizacionEnviado = cotizacionEnviada,
                FechaCorreoCotizacion = fechaCorreoCotizacion,
                IdPdfCotizacion = idPdfCotizacion,
                IdProyecto = idProy,
                FolioProyecto = folioProy ?? folioUnificado
            };
        }
    }
}
