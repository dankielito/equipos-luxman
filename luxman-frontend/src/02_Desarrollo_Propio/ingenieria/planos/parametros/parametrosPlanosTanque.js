/**
 * Parámetros técnicos de tanques inoxidables, insumos base y constantes CAD/DXF.
 * Controla:
 * - Tipos de fondo industrial (Plano, Cónico y Toriesférico ASME F&D).
 * - Presets rápidos de tanques de 200 L a 10,000 L basados en hojas comerciales.
 * - Catálogo inicial de materiales e insumos de fabricación para costeo.
 * - Capas técnicas DXF R12, cuadrícula ISO y coordenadas base del lienzo SVG.
 */

// Tipos de cabezal/fondo soportados en cálculo volumétrico y dibujo CAD
export const TIPOS_FONDO = ["Plano", "Cónico", "Toriesférico"];
export const FONDO_INICIAL_TANQUE = "Plano";

// 6 referencias rápidas basadas en alturas comerciales de hoja (1.22, 1.52 y 2.44 m)
export const MEDIDAS_REFERENCIA = [
  { capacidad: "200 L", radio_m: "0.28", longitud_m: "0.85" },
  { capacidad: "500 L", radio_m: "0.36", longitud_m: "1.22" },
  { capacidad: "1,000 L", radio_m: "0.51", longitud_m: "1.22" },
  { capacidad: "2,000 L", radio_m: "0.65", longitud_m: "1.52" },
  { capacidad: "5,000 L", radio_m: "0.81", longitud_m: "2.44" },
  { capacidad: "10,000 L", radio_m: "1.14", longitud_m: "2.44" },
];

// Catálogo base de materiales e insumos ordenado del más común al menos común
export const crearMaterialesIniciales = () => [
  {
    clave: "lamina_inoxidable",
    concepto: "Lámina de acero inoxidable",
    unidad: "hojas",
    seleccionado: true,
    es_lamina: true,
    es_personalizado: false,
    cantidad: "1",
    precio_unitario: "",
  },
  {
    clave: "fondos_tapas",
    concepto: "Fondos / Tapas (superior e inferior)",
    unidad: "pzas",
    seleccionado: false,
    es_lamina: false,
    es_personalizado: false,
    cantidad: "2",
    precio_unitario: "",
  },
  {
    clave: "soldadura_argon",
    concepto: "Soldadura TIG y Gas Argón",
    unidad: "lote",
    seleccionado: false,
    es_lamina: false,
    es_personalizado: false,
    cantidad: "1",
    precio_unitario: "",
  },
  {
    clave: "consumibles_acabado",
    concepto: "Consumibles de acabado sanitario (discos, lijas, pasta decapante)",
    unidad: "lote",
    seleccionado: false,
    es_lamina: false,
    es_personalizado: false,
    cantidad: "1",
    precio_unitario: "",
  },
  {
    clave: "patas_soportes",
    concepto: "Patas / Soportes estructurales",
    unidad: "pzas",
    seleccionado: false,
    es_lamina: false,
    es_personalizado: false,
    cantidad: "4",
    precio_unitario: "",
  },
  {
    clave: "boquillas",
    concepto: "Boquillas, codos y férulas (Clamp / NPT)",
    unidad: "pzas",
    seleccionado: false,
    es_lamina: false,
    es_personalizado: false,
    cantidad: "3",
    precio_unitario: "",
  },
  {
    clave: "valvulas",
    concepto: "Válvulas de descarga",
    unidad: "pza",
    seleccionado: false,
    es_lamina: false,
    es_personalizado: false,
    cantidad: "1",
    precio_unitario: "",
  },
  {
    clave: "manway",
    concepto: "Registro hombre (Manway) con empaque",
    unidad: "pza",
    seleccionado: false,
    es_lamina: false,
    es_personalizado: false,
    cantidad: "1",
    precio_unitario: "",
  },
  {
    clave: "tornilleria_empaques",
    concepto: "Tornillería, bridas y empaques",
    unidad: "lote",
    seleccionado: false,
    es_lamina: false,
    es_personalizado: false,
    cantidad: "1",
    precio_unitario: "",
  },
  {
    clave: "accesorios_opcionales",
    concepto: "Accesorios opcionales (indicador de nivel, mirilla, bola CIP, agitación)",
    unidad: "lote",
    seleccionado: false,
    es_lamina: false,
    es_personalizado: false,
    cantidad: "1",
    precio_unitario: "",
  },
];

// Definición de capas técnicas para exportación AutoCAD DXF R12 (AC1009)
export const CAPAS_DXF_R12 = [
  ["CONTORNO", 7, "CONTINUOUS"],
  ["EJES", 1, "CENTER"],
  ["COTAS", 5, "CONTINUOUS"],
  ["ACCESORIOS", 3, "CONTINUOUS"],
  ["DESARROLLO", 2, "CONTINUOUS"],
  ["CAJETIN", 7, "CONTINUOUS"],
];

// Referencias perimetrales del marco técnico ISO en el lienzo SVG (1100 × 760)
export const COLUMNAS_CUADRICULA_CAD = [1, 2, 3, 4, 5, 6];
export const FILAS_CUADRICULA_CAD = ["A", "B", "C", "D"];

// Centros geométricos del lienzo SVG para Elevación y Planta
export const COORDENADAS_BASE_PLANO_SVG = {
  cxElev: 290,
  yCentroElev: 295,
  cxPlanta: 815,
  cyPlanta: 285,
};
