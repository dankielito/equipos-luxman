/**
 * Parámetros y configuraciones del contenedor principal del Panel Directivo (/directivo).
 * Controla:
 * - Pestaña activa inicial y las 7 opciones del menú lateral de LUXMAN ERP.
 * - Estado inicial del formulario de alta/edición del Directorio de Clientes.
 * - Límites de archivo PDF adjunto (12 MB), URL de seguimiento y datos de firma SMTP.
 */

// Submódulo mostrado por defecto al iniciar sesión en /directivo
export const SUBMODULO_INICIAL_PANEL = 'dashboard';

// Menú lateral de navegación del Panel Directivo
export const OPCIONES_MENU_DIRECTIVO = [
  { id: 'dashboard', texto: 'Dashboard Ejecutivo' },
  { id: 'cotizador', texto: 'Calculadora Técnica' },
  { id: 'solicitudes', texto: 'Solicitudes Clientes' },
  { id: 'memebretes', texto: 'Generador de Membretes' },
  { id: 'ventas', texto: 'Ventas y Proyectos' },
  { id: 'acta', texto: 'Acta de Entrega Logística' },
  { id: 'crm', texto: 'Directorio de Clientes' },
];

// Estado limpio para registrar un cliente en el directorio comercial
export const FORMULARIO_CLIENTE_INICIAL = {
  nombre_cliente: '',
  nombre_contacto: '',
  sector: 'Agroalimentaria',
  rfc_cliente: '',
  telefono: '',
  correo: '',
};

// Tamaño máximo permitido para adjuntar un archivo PDF desde el equipo (12 MB)
export const LIMITE_BYTES_PDF_CORREO = 12 * 1024 * 1024;

// Portal público de rastreo incluido en el correo de confirmación de folio
export const URL_PORTAL_SEGUIMIENTO = 'https://luxman.tech';

// Datos mostrados en la vista previa de firma institucional automática del correo SMTP
export const FIRMA_INSTITUCIONAL_CORREO = {
  responsable: 'Ing. Raúl Romero Juárez',
  empresa: 'Equipos Inoxidables Luxman',
  whatsapp: 'WhatsApp: +52 1 55 3027 9919',
};
