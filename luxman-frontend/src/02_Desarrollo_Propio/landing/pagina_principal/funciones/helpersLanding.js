// Funciones auxiliares de sugerencias del asistente, formateo telefónico/fechas y armado de payloads.
import {
  SUGERENCIAS_PASO3_POR_SECTOR,
  EXTRA_SOLIDOS_POR_SECTOR,
} from '../parametros/parametrosAsistenteCotizacion';

export function obtenerSugerenciasProductos(sector, tipoEquipo) {
  const catalogo = SUGERENCIAS_PASO3_POR_SECTOR[sector] || SUGERENCIAS_PASO3_POR_SECTOR.Otro;
  const lista = [...catalogo.productos];
  const esMezcladoraPolvos = /mezcladora|list[oó]n/i.test(tipoEquipo || '');

  if (!esMezcladoraPolvos) return lista;

  const patronPolvos = /polvo|harina|especia|granulado|s[oó]lido|sal/i;
  const prioritarios = lista.filter((item) => patronPolvos.test(item));
  const restantes = lista.filter((item) => !patronPolvos.test(item));

  if (prioritarios.length > 0) {
    return [...prioritarios, ...restantes];
  }

  const sugerenciaSolidos =
    EXTRA_SOLIDOS_POR_SECTOR[sector] || 'Polvos, granulados y sólidos secos';

  return [sugerenciaSolidos, ...lista];
}

export function obtenerSugerenciasTermicas(sector, tipoEquipo) {
  const catalogo = SUGERENCIAS_PASO3_POR_SECTOR[sector] || SUGERENCIAS_PASO3_POR_SECTOR.Otro;
  const lista = [...catalogo.termicas];
  const priorizarChaqueta = /marmita|enchaquetado/i.test(tipoEquipo || '');

  if (!priorizarChaqueta) return lista;

  const patronChaqueta = /chaqueta|vapor|agua caliente|agua helada|aceite t[eé]rmico/i;
  const patronAmbiente = /^temperatura ambiente/i;

  const chaquetas = lista.filter((item) => patronChaqueta.test(item));
  const otrosTermicos = lista.filter(
    (item) => !patronChaqueta.test(item) && !patronAmbiente.test(item)
  );
  const ambiente = lista.filter((item) => patronAmbiente.test(item));

  if (chaquetas.length === 0) {
    return ['Chaqueta de vapor, agua o aceite térmico', ...otrosTermicos, ...ambiente];
  }

  return [...chaquetas, ...otrosTermicos, ...ambiente];
}

export function construirResumenGuiadoPaso3(datos) {
  const partes = [];
  if (datos.producto_procesar && datos.producto_procesar.trim()) {
    partes.push(`Producto: ${datos.producto_procesar.trim()}`);
  }
  if (datos.condiciones_termicas && datos.condiciones_termicas.trim()) {
    partes.push(`Condiciones térmicas: ${datos.condiciones_termicas.trim()}`);
  }
  return partes.join(' | ');
}

export function formatearFechaLargaMx(fechaIso) {
  if (!fechaIso) return 'Por confirmar';
  if (/^\d{4}-\d{2}-\d{2}$/.test(fechaIso)) {
    const [anio, mes, dia] = fechaIso.split('-').map(Number);
    const meses = [
      'enero',
      'febrero',
      'marzo',
      'abril',
      'mayo',
      'junio',
      'julio',
      'agosto',
      'septiembre',
      'octubre',
      'noviembre',
      'diciembre',
    ];
    return `${String(dia).padStart(2, '0')} de ${meses[mes - 1]} de ${anio}`;
  }
  return fechaIso;
}

export function construirDetalleEspecificaciones(tipoFondo, especificaciones) {
  const base = `Fondo: ${tipoFondo || 'Por definir'}`;
  return especificaciones && especificaciones.trim()
    ? `${base} | ${especificaciones.trim()}`
    : base;
}

export function formatearTelefonoMx(valorCrudo) {
  let texto = String(valorCrudo || '').trim();
  if (/^\+52[\s-]*/.test(texto)) {
    texto = texto.replace(/^\+52[\s-]*/, '');
  }
  const digitos = texto.replace(/\D/g, '').slice(0, 10);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 6) return `${digitos.slice(0, 2)} ${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)} ${digitos.slice(2, 6)} ${digitos.slice(6, 10)}`;
}

export function construirTextoWhatsappSolicitud(datosChat, etiquetaReferencia) {
  const lineasWhatsapp = [
    `Hola Ing. Raúl, registré la solicitud ${etiquetaReferencia} en Equipos Inoxidables Luxman:`,
    `- Sector: ${datosChat.sector}`,
    `- Equipo: ${datosChat.tipo_equipo}`,
    `- Capacidad: ${datosChat.capacidad_litros}`,
    `- Fondo: ${datosChat.tipo_fondo}`,
  ];
  if (datosChat.producto_procesar.trim()) {
    lineasWhatsapp.push(`- Producto: ${datosChat.producto_procesar.trim()}`);
  }
  if (datosChat.condiciones_termicas.trim()) {
    lineasWhatsapp.push(`- Condiciones térmicas: ${datosChat.condiciones_termicas.trim()}`);
  }
  lineasWhatsapp.push(`- Empresa: ${datosChat.empresa || datosChat.nombre}`);
  return encodeURIComponent(lineasWhatsapp.join('\n'));
}
