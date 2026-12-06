/**
 * Parámetros, pasos y reglas de sugerencias dinámicas del Asistente de Ingeniería (4 pasos).
 * Controla:
 * - Opciones de sectores principales y subsectores desplegables en "Otros".
 * - Opciones de equipos, capacidades rápidas (500 L a 10,000 L) y tipos de fondo.
 * - Catálogo contextual de productos y condiciones térmicas por sector industrial.
 * - Estado inicial limpio del asistente conversacional.
 */

// Opciones mostradas en el Paso 1 del asistente
export const OPCIONES_SECTOR_CHAT = [
  'Agroalimentaria',
  'Farmacéutica',
  'Cosmética',
  'Química',
  'Otros',
];

// Subsectores desplegados cuando el prospecto elige "Otros"
export const SUBSECTORES_OTROS_CHAT = [
  'Petroquímica',
  'Tratamiento de aguas',
  'Minería',
  'Energía',
  'Construcción Industrial',
];

// Opciones de equipos mostradas en el Paso 2 del asistente
export const OPCIONES_EQUIPO_CHAT = [
  'Tanque de almacenamiento',
  'Tanque enchaquetado con agitación',
  'Reactor/Biorreactor',
  'Marmita',
  'Mezcladora de Doble Listón',
  'Agitadores Industriales',
  'Otro',
];

// Botones rápidos de capacidad y tipos de cabezal/fondo en el Paso 3
export const CAPACIDADES_RAPIDAS = ['500 L', '1,000 L', '2,000 L', '5,000 L', '10,000 L'];
export const FONDOS_SUGERIDOS = ['Plano', 'Cónico', 'Toriesférico', 'Por definir'];

// Catálogo de sugerencias rápidas por sector para el Paso 3 del cotizador
export const SUGERENCIAS_PASO3_POR_SECTOR = {
  Agroalimentaria: {
    productos: [
      'Lácteos, yogur y cremas',
      'Salsas, aderezos y purés',
      'Jarabes, mieles y bebidas',
      'Polvos, harinas y especias',
    ],
    termicas: [
      'Temperatura ambiente (15–25 °C)',
      'Pasteurización / Cocción (65–95 °C)',
      'Enfriamiento con agua helada / glicol (2–8 °C)',
      'Chaqueta de vapor saturado',
    ],
  },
  Farmacéutica: {
    productos: [
      'Agua purificada (PW / WFI)',
      'Jarabes y suspensiones orales',
      'Soluciones inyectables / estériles',
      'Polvos y granulados farmacéuticos',
    ],
    termicas: [
      'Temperatura ambiente controlada (20–25 °C)',
      'Calentamiento controlado (40–80 °C)',
      'Esterilización en sitio (SIP 121 °C)',
      'Chaqueta de enfriamiento y calentamiento',
    ],
  },
  Cosmética: {
    productos: [
      'Cremas, lociones y emulsiones',
      'Shampoo, geles y jabones líquidos',
      'Aceites esenciales y sueros',
      'Ceras y bálsamos',
    ],
    termicas: [
      'Temperatura ambiente (20–25 °C)',
      'Fusión de ceras / fases oleosas (70–85 °C)',
      'Calentamiento por agua caliente o aceite térmico',
      'Enfriamiento rápido post-emulsión',
    ],
  },
  Química: {
    productos: [
      'Solventes y resinas',
      'Detergentes y limpiadores industriales',
      'Ácidos, bases y aditivos',
      'Pinturas, recubrimientos y polímeros',
    ],
    termicas: [
      'Temperatura ambiente',
      'Reacción exotérmica (requiere enfriamiento)',
      'Calentamiento con aceite térmico (100–180 °C)',
      'Operación con vacío o presión positiva',
    ],
  },
  Otro: {
    productos: [
      'Líquidos de proceso industrial',
      'Emulsiones y mezclas viscosas',
      'Soluciones y aditivos industriales',
      'Polvos, granulados y sólidos secos',
    ],
    termicas: [
      'Temperatura ambiente',
      'Chaqueta de vapor o agua caliente',
      'Enfriamiento con agua helada / glicol',
      'Calentamiento con aceite térmico',
    ],
  },
};

// Sugerencias adicionales de sólidos cuando el equipo elegido es mezcladora en Cosmética o Química
export const EXTRA_SOLIDOS_POR_SECTOR = {
  Cosmética: 'Polvos cosméticos, talcos y sales',
  Química: 'Polvos químicos, pigmentos y sólidos secos',
};

// Estado inicial del formulario de 4 pasos del asistente conversacional
export const DATOS_CHAT_INICIALES = {
  sector: '',
  tipo_equipo: '',
  capacidad_litros: '',
  es_capacidad_personalizada: false,
  litros_personalizados: '',
  tipo_fondo: 'Cónico',
  producto_procesar: '',
  condiciones_termicas: '',
  nombre: '',
  empresa: '',
  telefono: '',
  correo: '',
};
