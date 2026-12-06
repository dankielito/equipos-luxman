// Funciones auxiliares para descarga/apertura de PDFs en MongoDB, formato y errores HTTP.
import { URL_BASE } from '../../../../01_Infraestructura_Integrada/api/api';

export async function obtenerUrlPdf(id_documento) {
  const respuesta = await fetch(`${URL_BASE}/api/memebretes/${id_documento}/pdf`);
  if (!respuesta.ok) throw new Error('No se pudo cargar el PDF.');
  return URL.createObjectURL(await respuesta.blob());
}

export async function extraerMensajeError(respuesta) {
  const texto = await respuesta.text();
  try {
    const datosJson = JSON.parse(texto);
    return typeof datosJson === 'string'
      ? datosJson
      : datosJson.title || datosJson.mensaje || texto;
  } catch {
    return texto || `Error ${respuesta.status}`;
  }
}

export function formatearFechaHora(fechaIso) {
  return new Date(fechaIso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
}

export function obtenerAtencionDeCliente(clienteObj) {
  const contacto = (clienteObj?.nombre_contacto || '').trim();
  if (!contacto || contacto.toLowerCase() === 'por definir') {
    return '';
  }
  return contacto;
}
