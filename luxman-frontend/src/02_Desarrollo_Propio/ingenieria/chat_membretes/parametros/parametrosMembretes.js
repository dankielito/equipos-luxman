/**
 * Parámetros, catálogos y constantes del Generador de Membretes Ejecutivos.
 * Controla:
 * - Pestañas de navegación del módulo (Generar PDF, Historial y Papelera).
 * - Sectores del directorio comercial y estado inicial del alta rápida de clientes.
 * - Expresión regular para detectar instrucciones de corrección sobre un documento activo.
 * - Límites de zoom, dimensiones del visor PDF y textos guía del asistente.
 */

// Pestaña mostrada al abrir el Generador de Membretes
export const PESTANA_INICIAL_MEMBRETES = 'generar';

// Valor especial del selector "Para" que abre el modal de alta rápida de cliente
export const OPCION_NUEVO_CLIENTE = '__NUEVO_CLIENTE__';

// Catálogo de sectores industriales para el alta rápida en el Directorio de Clientes
export const SECTORES_DIRECTORIO = [
  'Agroalimentaria',
  'Farmacéutica',
  'Cosmética',
  'Química',
  'Petroquímica',
  'Tratamiento de aguas',
  'Minería',
  'Energía',
  'Construcción Industrial',
  'Otro',
];

// Expresión regular que identifica órdenes de corrección sobre el PDF en curso
export const REGEX_INSTRUCCION_CORRECCION =
  /^\s*(?:por favor[,\s]+)?(?:corrig[eé]|corregir|cambia|modifica|actualiza)\s+/i;

// Configuración del visor PDF embebido y caja de entrada
export const ZOOM_MINIMO = 0.5;
export const ZOOM_MAXIMO = 2.5;
export const PASO_ZOOM = 0.25;
export const ALTO_VISOR = 620;
export const ALTURA_MAXIMA_CAJA_TEXTO = 160;

// Mensaje inicial del asistente al abrir la conversación
export const MENSAJE_BIENVENIDA = {
  id: 'ia-inicial',
  rol: 'ia',
  tipo: 'texto',
  texto: 'Por favor inserta tu texto completo aquí',
};

// Textos guía del cuadro de captura de cotización
export const PLACEHOLDER_TEXTO_INICIAL = 'Pega aquí el texto de la cotización…';
export const PLACEHOLDER_TEXTO_CORRECCION =
  'Pega un texto nuevo o escribe: "corrige solo el precio a $15,000"';

// Estado inicial limpio del mini-modal para registrar un cliente nuevo
export const FORMULARIO_NUEVO_CLIENTE_INICIAL = {
  nombre_cliente: '',
  nombre_contacto: '',
  sector: 'Agroalimentaria',
  correo: '',
  telefono: '',
};
