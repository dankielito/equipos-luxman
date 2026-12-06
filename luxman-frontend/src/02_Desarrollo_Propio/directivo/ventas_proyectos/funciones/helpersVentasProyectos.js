// Funciones puras de formato, ordenamiento, filtrado y metadatos de Ventas y Proyectos.
import { PASOS_FABRICACION } from "../parametros/parametrosVentasProyectos";

export const formatearMoneda = (cantidad) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(cantidad || 0);

export const formatearFechaCorta = (fechaTexto) => {
  if (!fechaTexto) return "—";
  if (/^\d{4}-\d{2}-\d{2}$/.test(fechaTexto)) {
    const [anio, mes, dia] = fechaTexto.split("-");
    return `${dia}/${mes}/${anio}`;
  }
  const matchIso = String(fechaTexto).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (matchIso) {
    return `${matchIso[3]}/${matchIso[2]}/${matchIso[1]}`;
  }
  const iso = fechaTexto.endsWith("Z") ? fechaTexto : `${fechaTexto}Z`;
  return new Date(iso).toLocaleDateString("es-MX", { dateStyle: "short" });
};

export function normalizarTextoBusqueda(valor) {
  return String(valor || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function obtenerFechaIsoProyecto(fechaTexto) {
  if (!fechaTexto) return "";
  const match = String(fechaTexto).match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
}

export function obtenerTimestampCreacion(proyecto) {
  if (!proyecto?.fecha_creacion) return 0;
  const t = new Date(proyecto.fecha_creacion).getTime();
  return Number.isNaN(t) ? 0 : t;
}

export function compararProyectosMasRecientes(a, b) {
  const diffFecha = obtenerTimestampCreacion(b) - obtenerTimestampCreacion(a);
  if (diffFecha !== 0) return diffFecha;
  const diffId = (Number(b?.id_proyecto) || 0) - (Number(a?.id_proyecto) || 0);
  if (diffId !== 0) return diffId;
  return (Number(b?.numero_folio) || 0) - (Number(a?.numero_folio) || 0);
}

export function obtenerIndicePaso(etapa_fabricacion) {
  const idx = PASOS_FABRICACION.indexOf(etapa_fabricacion);
  return idx >= 0 ? idx + 1 : 0;
}

export function obtenerMetaEstadoFacturacion(estado_facturacion) {
  const estado = (estado_facturacion || "PENDIENTE").toUpperCase();
  if (estado === "FACTURADO_TOTAL") {
    return { clase: "text-bg-success", etiqueta: "Facturado 100%" };
  }
  if (estado === "ANTICIPO_FACTURADO") {
    return { clase: "text-bg-info text-dark", etiqueta: "Anticipo Facturado" };
  }
  return { clase: "text-bg-warning text-dark", etiqueta: "Facturación Pendiente" };
}

export function filtrarProyectosListado({
  pestanaVista,
  papelera,
  proyectos,
  filtroEstado,
  busquedaTexto,
  fechaFiltro,
  modoFechaFiltro,
  ahoraMs,
}) {
  const origen = pestanaVista === "papelera" ? papelera : proyectos;
  const ordenados = [...origen].sort(compararProyectosMasRecientes);

  let resultado = ordenados;

  if (pestanaVista === "activos") {
    if (filtroEstado === "RECIENTES") {
      const limite30DiasMs = ahoraMs - 30 * 24 * 60 * 60 * 1000;
      const ultimos30Dias = ordenados.filter(
        (p) => obtenerTimestampCreacion(p) >= limite30DiasMs
      );
      resultado = ultimos30Dias.length > 0 ? ultimos30Dias : ordenados.slice(0, 10);
    } else if (filtroEstado !== "TODOS") {
      resultado = ordenados.filter((p) => p.estado_venta === filtroEstado);
    }
  }

  const termino = normalizarTextoBusqueda(busquedaTexto);
  if (termino) {
    resultado = resultado.filter((p) => {
      const campos = [
        p.nombre_proyecto,
        p.codigo_folio,
        p.nombre_cliente,
        p.razon_social_facturacion,
        p.sector,
      ]
        .map(normalizarTextoBusqueda)
        .join(" ");
      return campos.includes(termino);
    });
  }

  if (fechaFiltro) {
    resultado = resultado.filter((p) => {
      const isoProyecto = obtenerFechaIsoProyecto(p.fecha_creacion);
      if (!isoProyecto) return false;
      return modoFechaFiltro === "desde"
        ? isoProyecto >= fechaFiltro
        : isoProyecto === fechaFiltro;
    });
  }

  return resultado;
}
