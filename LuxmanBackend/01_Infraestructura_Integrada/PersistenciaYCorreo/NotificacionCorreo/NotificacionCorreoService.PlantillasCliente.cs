using System;
using System.Net;
using LuxmanErp.Infraestructura.Parametros;
using LuxmanErp.Models;

namespace LuxmanErp.Services
{
    /// <summary>
    /// Plantillas HTML institucionales enviadas directamente al cliente:
    /// propuesta comercial con PDF adjunto y confirmación automática de folio LUX-YYYY-NNN.
    /// </summary>
    public partial class NotificacionCorreoService
    {
        private static string ConstruirHtmlCorreoCliente(
            SolicitudContacto solicitud,
            string asunto,
            string cuerpoRedactado)
        {
            _ = solicitud;
            string tituloSeguro = WebUtility.HtmlEncode(asunto);
            string cuerpoSeguro = WebUtility.HtmlEncode(cuerpoRedactado.Trim())
                .Replace("\r\n", "\n")
                .Replace("\r", "\n")
                .Replace("\n", "<br/>");

            return $@"<!DOCTYPE html>
<html lang=""es"">
<head>
  <meta charset=""UTF-8"">
  <title>{tituloSeguro}</title>
</head>
<body style=""margin:0;padding:24px 12px;background-color:#F4F6F9;font-family:'Segoe UI',Arial,sans-serif;color:#0F172A;"">
  <table role=""presentation"" width=""100%"" cellspacing=""0"" cellpadding=""0"" style=""max-width:620px;margin:0 auto;background-color:#FFFFFF;border:1px solid #DCE3EC;border-radius:10px;overflow:hidden;"">
    <tr>
      <td style=""background-color:#0A1628;padding:20px 28px;border-bottom:3px solid #2563EB;"">
        <div style=""font-size:16px;letter-spacing:1.8px;font-weight:700;color:#FFFFFF;"">
          EQUIPOS INOXIDABLES LUXMAN
        </div>
        <div style=""margin-top:4px;font-size:12px;color:#94A3B8;"">
          Diseño y Manufactura de Equipos de Proceso en Acero Inoxidable
        </div>
      </td>
    </tr>
    <tr>
      <td style=""padding:28px;font-size:15px;line-height:1.68;color:#1E293B;"">
        <div>{cuerpoSeguro}</div>

        <hr style=""border:none;border-top:1px solid #E2E8F0;margin:26px 0 18px 0;"" />

        <div style=""font-size:14px;line-height:1.6;color:#334155;"">
          Atte:<br/>
          <strong style=""color:#0A1628;"">Ing. Raúl Romero Juárez</strong><br/>
          Equipos Inoxidables Luxman<br/>
          WhatsApp: <a href=""https://wa.me/{ParametrosCorreo.TelefonoWhatsApp}"" style=""color:#2563EB;text-decoration:none;font-weight:600;"">+52 1 55 3027 9919</a>
        </div>
      </td>
    </tr>
    <tr>
      <td style=""padding:14px 28px;background-color:#F8FAFC;border-top:1px solid #E2E8F0;text-align:center;font-size:11.5px;color:#64748B;"">
        Av. Guadiana 203, Valle de Aragón 3ra Sección, Ecatepec, Estado de México • {ParametrosCorreo.UrlPortalPorDefecto}
      </td>
    </tr>
  </table>
</body>
</html>";
        }

        private static string ConstruirHtmlConfirmacionAutomaticaCliente(
            string folio,
            SolicitudContactoDTO datos,
            string appBaseUrl)
        {
            string folioSeguro = WebUtility.HtmlEncode(folio);
            string nombre = WebUtility.HtmlEncode(datos.Nombre?.Trim() ?? "Cliente");
            string empresa = WebUtility.HtmlEncode(string.IsNullOrWhiteSpace(datos.Empresa) ? "—" : datos.Empresa.Trim());
            string sector = WebUtility.HtmlEncode(string.IsNullOrWhiteSpace(datos.Sector) ? "Por definir" : datos.Sector.Trim());
            string equipo = WebUtility.HtmlEncode(string.IsNullOrWhiteSpace(datos.TipoEquipo) ? "Equipo en acero inoxidable" : datos.TipoEquipo.Trim());
            string capacidad = WebUtility.HtmlEncode(string.IsNullOrWhiteSpace(datos.CapacidadLitros) ? "Por definir" : datos.CapacidadLitros.Trim());
            string especificaciones = WebUtility.HtmlEncode(
                !string.IsNullOrWhiteSpace(datos.Especificaciones)
                    ? datos.Especificaciones.Trim()
                    : (!string.IsNullOrWhiteSpace(datos.Mensaje) ? datos.Mensaje.Trim() : "Sin especificaciones adicionales"));
            string urlPortal = WebUtility.HtmlEncode(appBaseUrl);
            string textoWa = Uri.EscapeDataString($"Hola Ing. Raúl, acabo de registrar la solicitud con folio {folio} en Equipos Inoxidables Luxman.");

            return $@"<!DOCTYPE html>
<html lang=""es"">
<head>
  <meta charset=""UTF-8"">
  <title>Confirmación de Solicitud {folioSeguro} — Equipos Inoxidables Luxman</title>
</head>
<body style=""margin:0;padding:24px 12px;background-color:#F4F6F9;font-family:'Segoe UI',Arial,sans-serif;color:#0F172A;"">
  <table role=""presentation"" width=""100%"" cellspacing=""0"" cellpadding=""0"" style=""max-width:620px;margin:0 auto;background-color:#FFFFFF;border:1px solid #DCE3EC;border-radius:10px;overflow:hidden;"">
    <tr>
      <td style=""background-color:#0A1628;padding:22px 28px;border-bottom:3px solid #2563EB;"">
        <div style=""font-size:16px;letter-spacing:1.8px;font-weight:700;color:#FFFFFF;"">
          EQUIPOS INOXIDABLES LUXMAN
        </div>
        <div style=""margin-top:4px;font-size:12.5px;color:#94A3B8;"">
          Confirmación de Solicitud de Cotización
        </div>
      </td>
    </tr>
    <tr>
      <td style=""padding:28px;font-size:15px;line-height:1.65;color:#1E293B;"">
        <p style=""margin:0 0 14px 0;"">
          Hola <strong>{nombre}</strong>, hemos registrado correctamente tu requerimiento técnico.
        </p>

        <div style=""background-color:#F8FAFC;border:1px solid #CBD5E1;border-left:4px solid #2563EB;border-radius:6px;padding:14px 18px;margin:0 0 18px 0;"">
          <div style=""font-size:11.5px;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;font-weight:700;"">
            Folio único de seguimiento
          </div>
          <div style=""font-size:20px;font-weight:800;font-family:Consolas,monospace;color:#0A1628;margin-top:2px;"">
            {folioSeguro}
          </div>
        </div>

        <p style=""margin:0 0 18px 0;font-size:14.5px;color:#0F172A;font-weight:500;"">
          Gracias por enviar tu solicitud, nuestro equipo se pondrá en contacto contigo vía correo electrónico o, si lo deseas, puedes ponerte en contacto vía WhatsApp.
        </p>

        <table role=""presentation"" width=""100%"" cellspacing=""0"" cellpadding=""0"" style=""border-collapse:collapse;background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;"">
          <tr>
            <td style=""padding:9px 14px;font-size:12.5px;color:#64748B;border-bottom:1px solid #E2E8F0;width:36%;"">Empresa</td>
            <td style=""padding:9px 14px;font-size:13.5px;color:#0F172A;font-weight:600;border-bottom:1px solid #E2E8F0;"">{empresa}</td>
          </tr>
          <tr>
            <td style=""padding:9px 14px;font-size:12.5px;color:#64748B;border-bottom:1px solid #E2E8F0;"">Sector industrial</td>
            <td style=""padding:9px 14px;font-size:13.5px;color:#0F172A;font-weight:600;border-bottom:1px solid #E2E8F0;"">{sector}</td>
          </tr>
          <tr>
            <td style=""padding:9px 14px;font-size:12.5px;color:#64748B;border-bottom:1px solid #E2E8F0;"">Equipo solicitado</td>
            <td style=""padding:9px 14px;font-size:13.5px;color:#0F172A;font-weight:600;border-bottom:1px solid #E2E8F0;"">{equipo}</td>
          </tr>
          <tr>
            <td style=""padding:9px 14px;font-size:12.5px;color:#64748B;border-bottom:1px solid #E2E8F0;"">Capacidad requerida</td>
            <td style=""padding:9px 14px;font-size:13.5px;color:#0F172A;font-weight:600;border-bottom:1px solid #E2E8F0;"">{capacidad}</td>
          </tr>
          <tr>
            <td style=""padding:10px 14px;font-size:12.5px;color:#64748B;vertical-align:top;"">Especificaciones</td>
            <td style=""padding:10px 14px;font-size:13px;color:#334155;line-height:1.5;white-space:pre-line;"">{especificaciones}</td>
          </tr>
        </table>

        <div style=""margin:22px 0 8px 0;"">
          <a href=""https://wa.me/{ParametrosCorreo.TelefonoWhatsApp}?text={textoWa}"" target=""_blank"" rel=""noopener noreferrer""
             style=""display:inline-block;background-color:#15803D;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:11px 22px;border-radius:6px;margin-right:8px;"">
            Contactar por WhatsApp
          </a>
          <a href=""{urlPortal}#rastreo"" target=""_blank"" rel=""noopener noreferrer""
             style=""display:inline-block;background-color:#0A1628;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:11px 20px;border-radius:6px;"">
            Rastrear mi folio
          </a>
        </div>

        <hr style=""border:none;border-top:1px solid #E2E8F0;margin:24px 0 16px 0;"" />

        <div style=""font-size:13.5px;line-height:1.55;color:#334155;"">
          Atte:<br/>
          <strong style=""color:#0A1628;"">Ing. Raúl Romero Juárez</strong><br/>
          Equipos Inoxidables Luxman · WhatsApp: +52 1 55 3027 9919
        </div>
      </td>
    </tr>
    <tr>
      <td style=""padding:14px 28px;background-color:#F8FAFC;border-top:1px solid #E2E8F0;text-align:center;font-size:11.5px;color:#64748B;"">
        Av. Guadiana 203, Valle de Aragón 3ra Sección, Ecatepec, Estado de México • {urlPortal}
      </td>
    </tr>
  </table>
</body>
</html>";
        }
    }
}
