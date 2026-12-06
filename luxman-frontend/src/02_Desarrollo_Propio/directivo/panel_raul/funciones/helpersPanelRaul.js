// Funciones auxiliares de estado de solicitud y plantillas de correo comercial.
import { URL_PORTAL_SEGUIMIENTO } from '../parametros/parametrosPanelRaul';

export function obtenerEstadoSolicitud(s) {
  const est = (s.estado_solicitud || '').toUpperCase();
  if (est === 'APROBADA' || est === 'RECHAZADA' || est === 'PENDIENTE') return est;
  return s.atendida ? 'APROBADA' : 'PENDIENTE';
}

export function extraerFechaDeseadaIso(mensaje) {
  if (!mensaje) return '';
  const match = mensaje.match(/\((20\d{2}-\d{2}-\d{2})\)/);
  return match ? match[1] : '';
}

export function construirBorradorFolio(solicitud, folio) {
  const saludo = solicitud.nombre ? `Estimado(a) ${solicitud.nombre},` : 'Estimado cliente,';
  const equipo = solicitud.tipo_equipo || 'tu equipo en acero inoxidable';
  return (
    `${saludo}\n\n` +
    `Te confirmamos que tu solicitud para "${equipo}" ha sido aprobada e incorporada a nuestra programación en Equipos Inoxidables Luxman.\n\n` +
    `Tu código de folio de seguimiento es: ${folio}\n\n` +
    `Puedes consultar en cualquier momento el avance de fabricación de tu pedido ingresando este folio en la sección "Seguimiento de Pedido" de nuestro portal web: ${URL_PORTAL_SEGUIMIENTO}\n\n` +
    `Quedamos a tus órdenes para cualquier detalle técnico adicional.`
  );
}

export function construirAsuntoYCuerpoCorreo(solicitud, opciones = {}) {
  const folio = opciones.folio || solicitud.folio || solicitud.folio_proyecto || '';
  const conFolio = Boolean(opciones.precargarFolio && folio);
  const esMotivoRechazo = Boolean(opciones.motivoRechazo);

  let asunto = folio
    ? `Propuesta de cotización ${folio} — Equipos Inoxidables Luxman`
    : 'Seguimiento a tu cotización — Equipos Inoxidables Luxman';
  let cuerpo = solicitud.nombre
    ? `Estimado(a) ${solicitud.nombre},\n\nAdjuntamos la cotización formal en PDF correspondiente a tu requerimiento${
        solicitud.tipo_equipo ? ` de "${solicitud.tipo_equipo}"` : ''
      }.\n\nQuedamos atentos a tus comentarios para iniciar fabricación.`
    : '';

  if (conFolio) {
    asunto = `Seguimiento a tu pedido ${folio} — Equipos Inoxidables Luxman`;
    cuerpo = construirBorradorFolio(solicitud, folio);
  } else if (esMotivoRechazo) {
    asunto = 'Respuesta a tu solicitud de cotización — Equipos Inoxidables Luxman';
    cuerpo = solicitud.nombre ? `Estimado(a) ${solicitud.nombre},\n\n` : '';
  }

  return { asunto, cuerpo };
}
