/**
 * Parámetros institucionales, catálogos visuales por sector y datos de contacto de la Landing Page.
 * Controla:
 * - Endpoints públicos de prospección (/api/solicitudes), catálogo (/api/catalogo) y seguimiento.
 * - Datos oficiales de contacto, planta industrial en Ecatepec y mapa embebido.
 * - Las 6 categorías del Catálogo de Equipos Fabricados y los 5 equipos principales.
 * - Las 4 fichas técnicas de Especialización Sectorial y las 5 etapas de rastreo de pedido.
 */
import { URL_BASE } from '../../../../01_Infraestructura_Integrada/api/api';

// Endpoints públicos consumidos desde la página principal
export const URL_SOLICITUDES = `${URL_BASE}/api/solicitudes`;
export const URL_SEGUIMIENTO = `${URL_BASE}/api/proyectos_venta/seguimiento`;
export const URL_CATALOGO_PUBLICO = `${URL_BASE}/api/catalogo`;

// Datos institucionales de ubicación, teléfono, correo y WhatsApp directo
export const DATOS_CONTACTO = {
  correo: 'luxmaninoxidables@gmail.com',
  telefono: '+52 1 55 3027 9919',
  whatsapp_numero: '5215530279919',
  ubicacion:
    'Av. Guadiana 203, Valle de Aragón 3ra Sección, Ecatepec, Estado de México',
};

// URL de Google Maps embebida en la sección de Ubicación y Contacto
export const URL_MAPA =
  'https://www.google.com/maps?q=Av.+Guadiana+203,+Valle+de+Arag%C3%B3n+3a+Secc,+55280+Ecatepec+de+Morelos,+M%C3%A9x.&output=embed';

// Clasificación base de las 20 fotografías reales en las 6 categorías del Showcase
export const CATEGORIAS_CARRUSEL = [
  {
    titulo: 'Marmitas Industriales',
    aleacion: 'AISI 304 / 316',
    equipo_chatbot: 'Marmita',
    descripcion:
      'Sistemas diseñados para cocción uniforme, mezclado dinámico y calentamiento controlado en la industria agroalimentaria y química.',
    imagenes: ['/img/equipos/1.jpg', '/img/equipos/11.jpg', '/img/equipos/16.jpg'],
  },
  {
    titulo: 'Reactores Químicos',
    aleacion: 'AISI 316L',
    equipo_chatbot: 'Reactor/Biorreactor',
    descripcion:
      'Construcción de alta resistencia para trabajar con presión y temperatura extremas, bajo estrictos estándares de seguridad.',
    imagenes: ['/img/equipos/12.jpg', '/img/equipos/18.jpg', '/img/equipos/19.jpg'],
  },
  {
    titulo: 'Mezcladoras de Doble Listón',
    aleacion: 'AISI 304',
    equipo_chatbot: 'Mezcladora de Doble Listón',
    descripcion:
      'Homogeneización rápida y continua para mezclas sólidas y polvos secos, minimizando tiempos de producción.',
    imagenes: [
      '/img/equipos/7.jpg',
      '/img/equipos/13.jpg',
      '/img/equipos/14.jpg',
      '/img/equipos/15.jpg',
      '/img/equipos/17.jpg',
    ],
  },
  {
    titulo: 'Tanques de Proceso y Almacén',
    aleacion: 'AISI 304 / 316',
    equipo_chatbot: 'Tanque de almacenamiento',
    descripcion:
      'Acabados sanitarios pulidos espejo que previenen la acumulación bacteriana y facilitan protocolos de limpieza CIP.',
    imagenes: [
      '/img/equipos/3.jpg',
      '/img/equipos/4.jpg',
      '/img/equipos/5.jpg',
      '/img/equipos/6.jpg',
    ],
  },
  {
    titulo: 'Tanques Enchaquetados',
    aleacion: 'AISI 304 / 316',
    equipo_chatbot: 'Tanque enchaquetado con agitación',
    descripcion:
      'Aislamiento térmico y chaqueta externa para recirculación de vapor o salmuera, ideal para fermentación y enfriamiento.',
    imagenes: ['/img/equipos/20.jpg'],
  },
  {
    titulo: 'Agitadores Industriales',
    aleacion: 'AISI 316',
    equipo_chatbot: 'Agitadores Industriales',
    descripcion:
      'Impulsores tipo turbina, áncora o hélice marina, calibrados según la viscosidad y reología de tu formulación.',
    imagenes: [
      '/img/equipos/2.jpg',
      '/img/equipos/8.jpg',
      '/img/equipos/9.jpg',
      '/img/equipos/10.jpg',
    ],
  },
];

// Lista numerada de líneas de fabricación mostrada en "¿Quiénes somos? / Fabricamos"
export const EQUIPOS_PRINCIPALES = [
  {
    numero: '01',
    nombre: 'Mezcladoras industriales',
    detalle: 'Incluyendo mezcladoras de doble listón para homogeneización de sólidos y polvos',
    equipo_chatbot: 'Mezcladora de Doble Listón',
  },
  {
    numero: '02',
    nombre: 'Reactores químicos',
    detalle: 'Recipientes en acero inoxidable AISI 316L con control térmico y agitación',
    equipo_chatbot: 'Reactor/Biorreactor',
  },
  {
    numero: '03',
    nombre: 'Marmitas fijas',
    detalle: 'Unidades de cocción y calentamiento por chaqueta de vapor o aceite térmico',
    equipo_chatbot: 'Marmita',
  },
  {
    numero: '04',
    nombre: 'Agitadores industriales',
    detalle: 'Impulsores tipo turbina, áncora y hélice calibrados según viscosidad de proceso',
    equipo_chatbot: 'Agitadores Industriales',
  },
  {
    numero: '05',
    nombre: 'Tanques de proceso',
    detalle: 'Almacenamiento y formulación sanitaria con fondos planos, cónicos o toriesféricos',
    equipo_chatbot: 'Tanque de almacenamiento',
  },
];

// Fichas normativas y técnicas por sector en "Especialización Sectorial"
export const SECTORES_INDUSTRIALES = [
  {
    numero: '01',
    sector: 'Agroalimentaria',
    norma_acabado:
      'NOM-251-SSA1 / Criterios 3-A Sanitary. Pulido sanitario interior Ra ≤ 0.8 µm con soldadura TIG pasivada compatible con limpieza CIP.',
    aleacion: 'AISI 304 / AISI 316L',
    equipos_tipicos: [
      'Tanques pasteurizadores enchaquetados con fondo cónico',
      'Marmitas fijas de cocción sanitaria',
      'Mezcladoras horizontales de doble listón para polvos alimentarios',
      'Tanques de almacenamiento, recepción láctea y preparación de jarabes',
    ],
  },
  {
    numero: '02',
    sector: 'Farmacéutica',
    norma_acabado:
      'NOM-059-SSA1 (BPF) / ASME BPE. Acabado espejo interior Ra ≤ 0.4 – 0.6 µm libre de zonas muertas, conexiones Clamp sanitarias y trazabilidad de material.',
    aleacion: 'AISI 316L Certificado',
    equipos_tipicos: [
      'Reactores y biorreactores sanitarios con fondo toriesférico',
      'Tanques de preparación de soluciones estériles con agitación',
      'Tanques móviles de transferencia sanitaria',
      'Recipientes de almacenamiento para agua grado farmacéutico',
    ],
  },
  {
    numero: '03',
    sector: 'Cosmética',
    norma_acabado:
      'ISO 22716 (GMP Cosmética). Superficie interior espejo sanitario Ra ≤ 0.8 µm y sistemas de raspado perimetral para emulsiones de media y alta viscosidad.',
    aleacion: 'AISI 304 / AISI 316L',
    equipos_tipicos: [
      'Tanques emulsionadores enchaquetados con agitación tipo áncora',
      'Marmitas fijas fundidoras de ceras y fases oleosas',
      'Tanques mezcladores de geles, cremas y shampoos con bola CIP',
      'Tanques de almacenamiento de materias primas e hidrolatos',
    ],
  },
  {
    numero: '04',
    sector: 'Química',
    norma_acabado:
      'Soldadura TIG de penetración completa y diseño estructural para resistencia frente a agentes corrosivos, solventes y ciclos térmicos exigentes.',
    aleacion: 'AISI 316 / AISI 316L',
    equipos_tipicos: [
      'Reactores químicos enchaquetados para resinas y polímeros',
      'Tanques de neutralización y dosificación de reactivos',
      'Agitadores industriales de turbina axial y radial',
      'Tanques pulmón y recipientes de proceso químico',
    ],
  },
];

// Etapas secuenciales del rastreador público de pedidos por folio
export const ETAPAS_RASTREO = [
  'Aprobado / Anticipo Recibido',
  'En Fabricación (Corte y Rolado)',
  'Soldadura y Pulido Sanitario',
  'Listo para Entrega',
  'Entregado',
];
