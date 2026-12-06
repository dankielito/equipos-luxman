/**
 * Parámetros comerciales, fiscales (SAT CFDI 4.0) y productivos de Ventas y Proyectos.
 * Controla:
 * - Endpoints REST de proyectos de venta, clientes y cálculos técnicos.
 * - Catálogo oficial de sectores industriales atendidos por Luxman (SECTORES_LUXMAN).
 * - Catálogos fiscales CFDI 4.0 (Uso de CFDI, Régimen Fiscal, Método y Forma de Pago) y tasa de IVA.
 * - Las 5 etapas de fabricación en planta, filtros de vista y estados iniciales de formularios.
 */
import { URL_BASE } from "../../../../01_Infraestructura_Integrada/api/api";

// Endpoints principales del módulo de Ventas y Proyectos
export const URL_PROYECTOS = `${URL_BASE}/api/proyectos_venta`;
export const URL_CLIENTES = `${URL_BASE}/api/clientes`;
export const URL_CALCULOS = `${URL_BASE}/api/calculos_tanques`;

// Sectores industriales disponibles para clasificar clientes y proyectos
export const SECTORES_LUXMAN = [
  "Agroalimentaria",
  "Farmacéutica",
  "Cosmética",
  "Química",
  "Petroquímica",
  "Tratamiento de aguas",
  "Minería",
  "Energía",
  "Construcción Industrial",
  "Otro",
];

// Catálogos fiscales estándar SAT México (CFDI 4.0)
export const CATALOGO_USO_CFDI = [
  "I08 - Otra maquinaria y equipo",
  "G03 - Gastos en general",
  "G01 - Adquisición de mercancías",
  "I01 - Construcciones",
  "S01 - Sin efectos fiscales",
];

export const CATALOGO_REGIMEN_FISCAL = [
  "601 - General de Ley Personas Morales",
  "612 - Personas Físicas con Actividades Empresariales y Profesionales",
  "626 - Régimen Simplificado de Confianza",
  "603 - Personas Morales con Fines no Lucrativos",
  "616 - Sin obligaciones fiscales",
];

export const CATALOGO_METODO_PAGO = [
  { valor: "PUE", texto: "PUE - Pago en una sola exhibición" },
  { valor: "PPD", texto: "PPD - Pago en parcialidades o diferido" },
];

export const CATALOGO_FORMA_PAGO = [
  "03 - Transferencia electrónica",
  "02 - Cheque nominativo",
  "04 - Tarjeta de crédito",
  "28 - Tarjeta de débito",
  "01 - Efectivo",
  "99 - Por definir",
];

// Tasa de IVA trasladado aplicable en facturación nacional
export const TASA_IVA_FACTURA = 0.16;

// Los 5 pasos productivos para la barra de progreso visual una vez aprobada la venta
export const PASOS_FABRICACION = [
  "Aprobado / Anticipo Recibido",
  "En Fabricación (Corte y Rolado)",
  "Soldadura y Pulido Sanitario",
  "Listo para Entrega",
  "Entregado",
];

// Botones de filtro rápido por estado comercial en la vista de proyectos activos
export const FILTROS_ESTADO_PROYECTO = [
  ["TODOS", "Todos"],
  ["RECIENTES", "Recientes"],
  ["COTIZADO", "Cotizados"],
  ["APROBADO", "Aprobados / En taller"],
  ["RECHAZADO", "Rechazados"],
];

// Estados iniciales limpios de los formularios de alta, cierre y facturación
export const FORMULARIO_PROYECTO_INICIAL = {
  id_cliente: "",
  id_solicitud: null,
  id_calculo: "",
  nombre_proyecto: "",
  sector: "Agroalimentaria",
  monto_cotizado: "",
};

export const FORMULARIO_CIERRE_INICIAL = {
  porcentaje_anticipo: "50",
  rfc_facturacion: "",
  razon_social_facturacion: "",
  fecha_compromiso_entrega: "",
};

export const FORMULARIO_FACTURA_INICIAL = {
  rfc_facturacion: "",
  razon_social_facturacion: "",
  regimen_fiscal: CATALOGO_REGIMEN_FISCAL[0],
  uso_cfdi: CATALOGO_USO_CFDI[0],
  metodo_pago: "PUE",
  forma_pago: CATALOGO_FORMA_PAGO[0],
  estado_facturacion: "FACTURADO_TOTAL",
};
