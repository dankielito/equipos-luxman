/**
 * Parámetros, opciones de catálogo, reglas de validación y textos base
 * del formulario público de solicitud de cotización y contacto de Luxman.
 */
import { URL_BASE } from '../../../../01_Infraestructura_Integrada/api/api';

// Endpoint del backend para registrar solicitudes públicas de contacto
export const URL_API = `${URL_BASE}/api/solicitudes`;

// Catálogo de tipos de equipo seleccionables por el prospecto
export const TIPOS_EQUIPO = [
  'Tanque de almacenamiento',
  'Tanque con agitación',
  'Sistema de proceso',
  'Mesas y estructuras',
  'Otro / No estoy seguro',
];

// Estado inicial limpio de los campos del formulario
export const FORMULARIO_VACIO = {
  nombre: '',
  empresa: '',
  correo: '',
  telefono: '',
  tipo_equipo: '',
  mensaje: '',
};

// Reglas de longitud y validación de campos HTML5
export const REGLAS_VALIDACION_CONTACTO = {
  maxNombre: 150,
  maxEmpresa: 150,
  maxCorreo: 150,
  minTelefono: 8,
  maxTelefono: 30,
  filasMensaje: 3,
  maxMensaje: 2000,
};

// Textos informativos, etiquetas de estado y mensajes de retroalimentación
export const TEXTOS_CONTACTO = {
  insignia: 'Cotización',
  titulo: 'Solicita tu cotización',
  descripcion:
    'Déjanos tus datos y un asesor de Luxman se pondrá en contacto contigo para entender tu proyecto y preparar una propuesta a la medida.',
  avisoHorario: 'Te contactamos en horario laboral.',
  avisoPrivacidad: 'Tus datos solo se usan para contactarte.',
  exitoTitulo: '¡Solicitud enviada!',
  exitoMensaje: 'Gracias por tu interés. Un asesor se comunicará contigo muy pronto.',
  botonOtraSolicitud: 'Enviar otra solicitud',
  placeholderSelector: 'Selecciona una opción',
  placeholderMensaje: 'Capacidad aproximada, tipo de producto, tiempos, etc.',
  botonEnviar: 'Enviar solicitud',
  botonEnviando: 'Enviando...',
  errorGenerico: 'No se pudo enviar tu solicitud.',
  errorConexion:
    'No pudimos conectar con el servidor. Intenta de nuevo o contáctanos por teléfono.',
};
