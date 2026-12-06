/**
 * Parámetros, endpoints, estado inicial, configuración del lienzo de firma digital,
 * reglas de validación y textos base del módulo de Acta de Entrega Logística.
 */
import { URL_BASE } from "../../../01_Infraestructura_Integrada/api/api";

// Endpoints del backend para actas de entrega y proyectos de venta
export const URL_ACTAS = `${URL_BASE}/api/actas_entrega`;
export const URL_PROYECTOS = `${URL_BASE}/api/proyectos_venta`;

// Prefijo de imagen histórica de prueba descartada como firma real
export const PREFIJO_GARABATO_HISTORICO =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAUAAAABkCAYAAAD32uk+";

// Estado inicial limpio de los campos de captura del acta
export const ESTADO_INICIAL_ACTA = {
  id_proyecto: "",
  nombre_receptor: "",
  puesto_receptor: "",
  observaciones: "",
};

// Dimensiones y estilo de trazo del elemento <canvas> de firma digital
export const CONFIG_CANVAS_FIRMA = {
  ancho: 640,
  alto: 190,
  altoMaximoCss: "190px",
  grosorTrazo: 3,
  estiloExtremo: "round",
  colorTrazo: "#0f172a",
  formatoExportacion: "image/png",
};

// Reglas de negocio, filtros de elegibilidad y límites de captura
export const REGLAS_VALIDACION_ACTA = {
  estadoVentaElegible: "APROBADO",
  etapaPrioritaria: "Listo para Entrega",
  etapaEntregado: "Entregado",
  maxNombreReceptor: 150,
  maxPuestoReceptor: 120,
  filasObservaciones: 2,
  tiempoRevocacionPdfMs: 60000,
  anchoMaximoContenedor: "1060px",
};

// Textos base y mensajes de validación o error del módulo logístico
export const TEXTOS_ACTA_LOGISTICA = {
  tituloModulo: "Acta de Entrega Logística",
  subtituloModulo:
    "Registra la recepción física del equipo con firma digital y marca automáticamente el proyecto como Entregado.",
  tituloFormulario: "Nueva Acta de Recepción de Equipo",
  tituloHistorial: "Historial de Actas de Entrega Firmadas",
  subtituloHistorial:
    "Respaldo permanente de recepciones de equipos registradas en base de datos.",
  errorConexionCarga:
    "No se pudo conectar con el servidor para consultar proyectos y actas.",
  errorProyectoRequerido: "Selecciona un proyecto aprobado pendiente de entrega.",
  errorReceptorRequerido: "Completa el nombre de la persona que recibe el equipo.",
  errorFirmaRequerida: "Falta capturar la firma digital de recepción en el recuadro.",
  errorGuardarActa: "No se pudo guardar el acta de entrega.",
  errorGenerarPdf: "No se pudo generar el PDF del acta.",
  tooltipConfirmarDeshabilitado:
    "Selecciona proyecto, ingresa el nombre del receptor y captura la firma del cliente",
};
