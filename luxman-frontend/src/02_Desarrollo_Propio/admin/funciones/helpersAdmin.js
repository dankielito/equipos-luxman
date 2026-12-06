// Funciones auxiliares de formato y metadatos visuales del Panel de Administración TI.
import { ETIQUETAS_ACCION_BITACORA } from '../parametros/parametrosAdmin';

export function formatearFechaHora(iso) {
  if (!iso) return '—';
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return '—';
  return fecha.toLocaleString('es-MX', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function etiquetaAccionBitacora(accion) {
  const clave = (accion || '').toUpperCase();
  if (ETIQUETAS_ACCION_BITACORA[clave]) {
    return ETIQUETAS_ACCION_BITACORA[clave];
  }
  return { texto: accion || 'Evento', clase: 'text-bg-secondary' };
}
