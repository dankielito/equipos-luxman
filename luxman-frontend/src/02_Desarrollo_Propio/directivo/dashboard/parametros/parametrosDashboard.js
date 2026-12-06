/**
 * Parámetros y paletas visuales del Dashboard Ejecutivo (/directivo).
 * Controla:
 * - Endpoint de consulta de métricas ejecutivas en tiempo real.
 * - Sectores industriales graficados en el comparativo comercial.
 * - Paletas de color para barras por sector y embudo de etapas de taller.
 * - Atajos rápidos de días para el filtro de próximas entregas comprometidas.
 */
import { URL_BASE } from "../../../../01_Infraestructura_Integrada/api/api";

// Endpoint principal de métricas del Dashboard Ejecutivo
export const URL_METRICAS = `${URL_BASE}/api/dashboard/metricas`;

// Sectores industriales incluidos en la comparativa de montos y proyectos
export const SECTORES_DASHBOARD = [
  "Agroalimentaria",
  "Farmacéutica",
  "Cosmética",
  "Química",
  "Otro",
];

// Paleta de colores asignada a las barras de monto vendido por sector
export const COLORES_SECTOR = [
  "#1d4ed8",
  "#0284c7",
  "#0d9488",
  "#4f46e5",
  "#64748b",
];

// Paleta progresiva para las 5 fases del embudo de fabricación en planta
export const COLORES_EMBUDO = [
  "#2563eb",
  "#0284c7",
  "#0891b2",
  "#0d9488",
  "#16a34a",
];

// Ventanas rápidas en días para filtrar entregas próximas
export const RANGOS_RAPIDOS_DIAS = [
  { dias: 7, etiqueta: "7 días" },
  { dias: 30, etiqueta: "30 días" },
];
