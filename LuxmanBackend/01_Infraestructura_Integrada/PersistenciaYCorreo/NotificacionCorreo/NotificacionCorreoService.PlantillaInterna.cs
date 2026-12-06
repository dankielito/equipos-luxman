using System;
using System.Net;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Plantilla HTML ejecutiva oscura para notificar al Director General sobre nuevas solicitudes web.
    /// </summary>
    public partial class NotificacionCorreoService
    {
        private static string ConstruirHtmlCorreo(int idSolicitud, string folio, SolicitudContactoDTO datos, string urlDirectivo)
        {
            DateTime ahora = MemebretePdfService.AhoraMexico();
            string folioSeguro = WebUtility.HtmlEncode(folio);
            string nombre = WebUtility.HtmlEncode(datos.Nombre?.Trim() ?? "Prospecto Web");
            string empresa = WebUtility.HtmlEncode(string.IsNullOrWhiteSpace(datos.Empresa) ? "No especificada" : datos.Empresa.Trim());
            string telefono = WebUtility.HtmlEncode(datos.Telefono?.Trim() ?? "—");
            string correo = WebUtility.HtmlEncode(datos.Correo?.Trim() ?? "—");
            string sector = WebUtility.HtmlEncode(string.IsNullOrWhiteSpace(datos.Sector) ? "Por definir" : datos.Sector.Trim());
            string equipo = WebUtility.HtmlEncode(string.IsNullOrWhiteSpace(datos.TipoEquipo) ? "Equipo en acero inoxidable" : datos.TipoEquipo.Trim());
            string capacidad = WebUtility.HtmlEncode(string.IsNullOrWhiteSpace(datos.CapacidadLitros) ? "Por definir en asesoría" : datos.CapacidadLitros.Trim());
            string especificaciones = WebUtility.HtmlEncode(
                !string.IsNullOrWhiteSpace(datos.Especificaciones)
                    ? datos.Especificaciones.Trim()
                    : (!string.IsNullOrWhiteSpace(datos.Mensaje) ? datos.Mensaje.Trim() : "Sin especificaciones adicionales"));
            string urlSegura = WebUtility.HtmlEncode(urlDirectivo);

            return $@"<!DOCTYPE html>
<html lang=""es"">
<head>
  <meta charset=""UTF-8"">
  <title>Nueva Solicitud de Cotización — Luxman</title>
</head>
<body style=""margin:0;padding:24px;background-color:#070D1F;font-family:'Segoe UI',Arial,sans-serif;color:#E2E8F0;"">
  <table role=""presentation"" width=""100%"" cellspacing=""0"" cellpadding=""0"" style=""max-width:620px;margin:0 auto;background-color:#0B152E;border:1px solid #1E3A5F;border-radius:14px;overflow:hidden;"">
    <tr>
      <td style=""background:linear-gradient(135deg,#070D1F 0%,#112240 100%);padding:24px 28px;border-bottom:2px solid #2563EB;"">
        <div style=""font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#38BDF8;font-weight:700;"">
          EQUIPOS INOXIDABLES LUXMAN • ASISTENTE DE PROSPECCIÓN
        </div>
        <h2 style=""margin:8px 0 4px 0;font-size:21px;color:#FFFFFF;"">
          Nueva Solicitud {folioSeguro} (#{idSolicitud})
        </h2>
        <div style=""font-size:13px;color:#94A3B8;"">
          Recibida el {ahora:dd/MM/yyyy} a las {ahora:HH:mm} hrs (Tiempo del Centro de México)
        </div>
      </td>
    </tr>
    <tr>
      <td style=""padding:24px 28px;"">
        <p style=""margin:0 0 16px 0;font-size:14.5px;color:#CBD5E1;line-height:1.5;"">
          Estimado <strong>Ing. Raúl Romero</strong>, un nuevo prospecto completó el flujo guiado de cotización en el portal público:
        </p>

        <table role=""presentation"" width=""100%"" cellspacing=""0"" cellpadding=""0"" style=""border-collapse:collapse;background-color:#112240;border-radius:10px;overflow:hidden;border:1px solid rgba(148,163,184,0.2);"">
          <tr>
            <td style=""padding:10px 14px;font-size:12.5px;color:#94A3B8;border-bottom:1px solid rgba(148,163,184,0.14);width:36%;"">Folio asignado</td>
            <td style=""padding:10px 14px;font-size:14px;color:#38BDF8;font-weight:700;font-family:Consolas,monospace;border-bottom:1px solid rgba(148,163,184,0.14);"">{folioSeguro}</td>
          </tr>
          <tr>
            <td style=""padding:10px 14px;font-size:12.5px;color:#94A3B8;border-bottom:1px solid rgba(148,163,184,0.14);width:36%;"">Contacto</td>
            <td style=""padding:10px 14px;font-size:14px;color:#FFFFFF;font-weight:600;border-bottom:1px solid rgba(148,163,184,0.14);"">{nombre}</td>
          </tr>
          <tr>
            <td style=""padding:10px 14px;font-size:12.5px;color:#94A3B8;border-bottom:1px solid rgba(148,163,184,0.14);"">Empresa</td>
            <td style=""padding:10px 14px;font-size:14px;color:#F8FAFC;border-bottom:1px solid rgba(148,163,184,0.14);"">{empresa}</td>
          </tr>
          <tr>
            <td style=""padding:10px 14px;font-size:12.5px;color:#94A3B8;border-bottom:1px solid rgba(148,163,184,0.14);"">Teléfono</td>
            <td style=""padding:10px 14px;font-size:14px;color:#38BDF8;border-bottom:1px solid rgba(148,163,184,0.14);"">{telefono}</td>
          </tr>
          <tr>
            <td style=""padding:10px 14px;font-size:12.5px;color:#94A3B8;border-bottom:1px solid rgba(148,163,184,0.14);"">Correo electrónico</td>
            <td style=""padding:10px 14px;font-size:14px;color:#38BDF8;border-bottom:1px solid rgba(148,163,184,0.14);"">{correo}</td>
          </tr>
          <tr>
            <td style=""padding:10px 14px;font-size:12.5px;color:#94A3B8;border-bottom:1px solid rgba(148,163,184,0.14);"">Sector industrial</td>
            <td style=""padding:10px 14px;font-size:14px;color:#FFFFFF;font-weight:600;border-bottom:1px solid rgba(148,163,184,0.14);"">{sector}</td>
          </tr>
          <tr>
            <td style=""padding:10px 14px;font-size:12.5px;color:#94A3B8;border-bottom:1px solid rgba(148,163,184,0.14);"">Equipo requerido</td>
            <td style=""padding:10px 14px;font-size:14px;color:#FFFFFF;font-weight:600;border-bottom:1px solid rgba(148,163,184,0.14);"">{equipo}</td>
          </tr>
          <tr>
            <td style=""padding:10px 14px;font-size:12.5px;color:#94A3B8;border-bottom:1px solid rgba(148,163,184,0.14);"">Capacidad estimada</td>
            <td style=""padding:10px 14px;font-size:14px;color:#F8FAFC;border-bottom:1px solid rgba(148,163,184,0.14);"">{capacidad}</td>
          </tr>
          <tr>
            <td style=""padding:12px 14px;font-size:12.5px;color:#94A3B8;vertical-align:top;"">Especificaciones y detalles</td>
            <td style=""padding:12px 14px;font-size:13.5px;color:#E2E8F0;line-height:1.5;white-space:pre-line;"">{especificaciones}</td>
          </tr>
        </table>

        <div style=""text-align:center;margin:26px 0 10px 0;"">
          <a href=""{urlSegura}"" target=""_blank"" rel=""noopener noreferrer""
             style=""display:inline-block;background-color:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:15px;padding:13px 28px;border-radius:8px;"">
            Abrir Panel Directivo
          </a>
        </div>
      </td>
    </tr>
    <tr>
      <td style=""padding:14px 28px;background-color:#070D1F;border-top:1px solid rgba(148,163,184,0.15);text-align:center;font-size:11.5px;color:#64748B;"">
        Notificación automática de Equipos Inoxidables Luxman • Av. Guadiana 203, Ecatepec, Estado de México
      </td>
    </tr>
  </table>
</body>
</html>";
        }
    }
}
