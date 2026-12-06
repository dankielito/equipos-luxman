/**
 * Parámetros y catálogos estáticos del Panel de Administración Técnica (/admin).
 * Controla:
 * - Pestañas de navegación lateral y módulo activo inicial.
 * - Los 4 sectores industriales oficiales y las 6 categorías del catálogo visual.
 * - Reglas de formato para carga de imágenes y validación del PIN de 5 dígitos.
 * - Filtros y etiquetas visuales (badges) de la Bitácora de Auditoría.
 */

// Módulo seleccionado al abrir el panel de administración TI
export const MODULO_INICIAL_ADMIN = 'catalogo';

// Opciones del menú lateral del Panel de Administrador (/admin)
export const OPCIONES_MENU_ADMIN = [
  { id: 'catalogo', texto: 'Catálogo Visual por Sector' },
  { id: 'seguridad', texto: 'Seguridad y Accesos' },
  { id: 'bitacora', texto: 'Bitácora de Auditoría' },
  { id: 'sistema', texto: 'Estado del Sistema y Respaldo' },
  { id: 'actas', texto: 'Actas de Entrega Logística' },
];

// Los 4 sectores industriales oficiales mostrados en el catálogo público
export const SECTORES_OFICIALES = [
  'Agroalimentaria',
  'Farmacéutica',
  'Cosmética',
  'Química',
];

// Líneas de equipo disponibles al publicar fotografías en el showcase
export const CATEGORIAS_SHOWCASE = [
  'Marmitas Industriales',
  'Reactores Químicos',
  'Mezcladoras de Doble Listón',
  'Tanques de Proceso y Almacén',
  'Tanques Enchaquetados',
  'Agitadores Industriales',
];

// Categoría preseleccionada por defecto para cada sector oficial
export const CATEGORIA_DEFECTO_POR_SECTOR = {
  Agroalimentaria: 'Marmitas Industriales',
  Farmacéutica: 'Tanques de Proceso y Almacén',
  Cosmética: 'Tanques Enchaquetados',
  Química: 'Reactores Químicos',
};

// Tipos MIME aceptados en los selectores ocultos de subida y reemplazo de fotos
export const TIPOS_IMAGEN_ACEPTADOS = 'image/jpeg,image/png,image/webp,image/gif';

// Reglas de validación del PIN de acceso del Panel Directivo (/directivo)
export const LONGITUD_PIN_DIRECTOR = 5;
export const REGEX_PIN_DIRECTOR = /^\d{5}$/;

// Filtros rápidos por categoría de evento en la Bitácora de Auditoría
export const FILTROS_BITACORA = [
  { clave: 'TODAS', etiqueta: 'Todos los eventos' },
  { clave: 'INICIO_SESION', etiqueta: 'Inicios de sesión' },
  { clave: 'CAMBIO_PIN', etiqueta: 'Cambio de PIN' },
  { clave: 'CATALOGO', etiqueta: 'Catálogo de imágenes' },
  { clave: 'SOLICITUDES', etiqueta: 'Aprobación / Rechazo' },
  { clave: 'ACTAS', etiqueta: 'Actas de entrega' },
  { clave: 'DESCARGA_RESPALDO', etiqueta: 'Respaldos' },
];

// Mapa de textos legibles y clases Bootstrap por código de acción de auditoría
export const ETIQUETAS_ACCION_BITACORA = {
  INICIO_SESION: { texto: 'Inicio de sesión', clase: 'text-bg-primary' },
  CAMBIO_PIN: { texto: 'Cambio de PIN', clase: 'text-bg-warning' },
  SUBIDA_IMAGEN: { texto: 'Subida de imagen', clase: 'text-bg-success' },
  REEMPLAZO_IMAGEN: { texto: 'Reemplazo de imagen', clase: 'text-bg-info' },
  ELIMINACION_IMAGEN: { texto: 'Eliminación de imagen', clase: 'text-bg-danger' },
  APROBACION_SOLICITUD: { texto: 'Solicitud aprobada', clase: 'text-bg-success' },
  ENVIO_COTIZACION: { texto: 'Cotización enviada', clase: 'text-bg-primary' },
  ACTA_ENTREGA: { texto: 'Acta de entrega', clase: 'text-bg-success' },
  PAPELERA_ACTA: { texto: 'Acta en papelera', clase: 'text-bg-warning' },
  RESTAURACION_ACTA: { texto: 'Acta restaurada', clase: 'text-bg-info' },
  ELIMINACION_ACTA: { texto: 'Acta eliminada', clase: 'text-bg-danger' },
  RECHAZO_SOLICITUD: { texto: 'Solicitud rechazada', clase: 'text-bg-secondary' },
  DESCARGA_RESPALDO: { texto: 'Descarga de respaldo', clase: 'text-bg-dark' },
};
