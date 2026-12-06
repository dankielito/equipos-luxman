/**
 * Parámetros, catálogos comerciales, validaciones y estado inicial de la Calculadora Técnica.
 * Controla:
 * - Endpoints REST de cálculos de tanques (/api/calculos_tanques) y directorio (/api/clientes).
 * - Formatos comerciales de hoja de acero inoxidable (4'×8', 4'×10' y 5'×10').
 * - Reglas de validación de entradas numéricas positivas.
 * - Estados iniciales del formulario y estilo visual de tarjetas de ingeniería.
 */
import { URL_BASE } from "../../../../01_Infraestructura_Integrada/api/api";

// Endpoints principales consumidos por FormularioCotizacion
export const URL_API_CALCULOS = `${URL_BASE}/api/calculos_tanques`;
export const URL_API_CLIENTES = `${URL_BASE}/api/clientes`;

// Pestañas principales del módulo ('calculo' | 'planos')
export const PESTANA_INICIAL_COTIZADOR = "calculo";

// Modos de dimensionamiento geométrico ('por_medidas' | 'por_capacidad')
export const MODO_CALCULO_INICIAL = "por_medidas";

// Formatos estándar de hoja comercial inoxidable y su área útil en m²
export const HOJAS_COMERCIALES = [
  { valor: "1.22x2.44", etiqueta: "1.22 × 2.44 m (4' × 8' • 2.98 m²)", area_m2: 1.22 * 2.44 },
  { valor: "1.22x3.05", etiqueta: "1.22 × 3.05 m (4' × 10' • 3.72 m²)", area_m2: 1.22 * 3.05 },
  { valor: "1.52x3.05", etiqueta: "1.52 × 3.05 m (5' × 10' • 4.64 m²)", area_m2: 1.52 * 3.05 },
];

export const MEDIDA_HOJA_INICIAL = "1.22x2.44";

// Teclas bloqueadas en campos numéricos estrictamente positivos
export const TECLAS_NUMERICAS_BLOQUEADAS = ["-", "+", "e", "E"];

// Estado inicial para el registro rápido de cliente desde Bloque 3
export const NUEVO_CLIENTE_INICIAL = { nombre_cliente: "" };

// Estilo base de contenedores blancos de la calculadora técnica
export const ESTILO_TARJETA = {
  background: "#ffffff",
  color: "#0f172a",
  borderRadius: "0.9rem",
  border: "1px solid rgba(226, 232, 240, 0.95)",
  boxShadow: "0 4px 16px -4px rgba(15, 23, 42, 0.06)",
};
