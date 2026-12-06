/**
 * Utilidades de validación de firma Base64, formato de fecha, ordenamiento de proyectos
 * elegibles y descarga automática del documento PDF del acta de entrega.
 */
import {
  URL_ACTAS,
  PREFIJO_GARABATO_HISTORICO,
  REGLAS_VALIDACION_ACTA,
  TEXTOS_ACTA_LOGISTICA,
} from "../parametros/parametrosActaLogistica";

export const tieneFirmaDigitalReal = (firmaBase64) => {
  if (!firmaBase64 || typeof firmaBase64 !== "string") return false;
  const limpia = firmaBase64.trim();
  if (!limpia || !limpia.startsWith("data:image/")) return false;
  if (limpia.startsWith("data:image/svg")) return false;
  if (limpia.startsWith(PREFIJO_GARABATO_HISTORICO)) return false;
  return true;
};

export const formatearFechaHora = (fechaIso) => {
  if (!fechaIso) return "—";
  const iso = fechaIso.endsWith("Z") ? fechaIso : `${fechaIso}Z`;
  return new Date(iso).toLocaleString("es-MX", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

export const filtrarYOrdenarProyectosElegibles = (todosProyectos) =>
  (Array.isArray(todosProyectos) ? todosProyectos : [])
    .filter(
      (p) =>
        p.estado_venta === REGLAS_VALIDACION_ACTA.estadoVentaElegible &&
        p.etapa_fabricacion !== REGLAS_VALIDACION_ACTA.etapaEntregado &&
        !p.acta_entrega_generada
    )
    .sort((a, b) => {
      const aListo =
        a.etapa_fabricacion === REGLAS_VALIDACION_ACTA.etapaPrioritaria ? 1 : 0;
      const bListo =
        b.etapa_fabricacion === REGLAS_VALIDACION_ACTA.etapaPrioritaria ? 1 : 0;
      if (aListo !== bListo) return bListo - aListo;
      const fechaA = a.fecha_creacion ? new Date(a.fecha_creacion).getTime() : 0;
      const fechaB = b.fecha_creacion ? new Date(b.fecha_creacion).getTime() : 0;
      if (fechaA !== fechaB) return fechaB - fechaA;
      return Number(b.id_proyecto || 0) - Number(a.id_proyecto || 0);
    });

export const solicitarDescargaPdfActa = async (acta) => {
  const respuesta = await fetch(`${URL_ACTAS}/${acta.id_acta}/pdf`);
  if (!respuesta.ok) {
    throw new Error(
      (await respuesta.text()) || TEXTOS_ACTA_LOGISTICA.errorGenerarPdf
    );
  }
  const archivoBlob = await respuesta.blob();
  const urlTemporal = URL.createObjectURL(archivoBlob);
  const enlace = document.createElement("a");
  enlace.href = urlTemporal;
  enlace.download = `Acta_Entrega_Luxman_${acta.codigo_folio}.pdf`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(
    () => URL.revokeObjectURL(urlTemporal),
    REGLAS_VALIDACION_ACTA.tiempoRevocacionPdfMs
  );
};
