export type ImagenFuente = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export const imagenProducto: ImagenFuente = {
  src: "/images/fuentes-llenador/fuente-ambiente.webp",
  alt: "Fuente de agua Hidrotecnos instalada en una oficina, con el llenador de botellas",
  width: 1200,
  height: 1200,
};

/** La segunda foto del cliente, para la sección «La fuente». */
export const imagenFuente: ImagenFuente = {
  src: "/images/fuentes-llenador/fuente-blanco.webp",
  alt: "Fuente de agua Hidrotecnos de pared con llenador de botellas, sobre fondo blanco",
  width: 900,
  height: 900,
};

/** Los cuatro datos que resuelven «¿esta gente responde?». */
export const confianza = [
  {
    titulo: "Desde 2011",
    detalle: "Más de una década purificando agua en Panamá",
  },
  {
    titulo: "Garantía de 3 años",
    detalle: "Compresor y defectos de fábrica",
  },
  {
    titulo: "Purificador gratis",
    detalle: "Ultrafiltración de 5 etapas incluida",
  },
  {
    titulo: "Técnicos propios",
    detalle: "Instalación y mantenimiento",
  },
  {
    titulo: "Protector de voltaje",
    detalle: "Incluido en la compra de tu fuente",
  },
];

/**
 * Para qué espacios sirve.
 *
 * Cada espacio lleva icono y una línea de uso: son descripciones de cómo se
 * usa la fuente en ese entorno, no datos técnicos.
 */
/** Un espacio de uso de la fuente, con su foto de escenario y su línea de contexto. */
type EspacioFuente = { nombre: string; foto: string; detalle: string };

export const paraQuien: {
  entrada: string;
  espacios: EspacioFuente[];
  limite: string;
} = {
  entrada:
    "Una fuente con llenador automático reemplaza garrafones y botellitas: cada persona llena su propia botella, sin cargar ni almacenar nada.",
  espacios: [

    { nombre: "Oficinas", foto: "/images/fuentes-llenador/escenario-oficina.webp", detalle: "Para equipos que beben agua todo el día" },
    { nombre: "Escuelas", foto: "/images/fuentes-llenador/escenario-escuela.webp", detalle: "Llenado rápido entre clases y recreos" },
    { nombre: "Gimnasios", foto: "/images/fuentes-llenador/escenario-gimnasio.webp", detalle: "Hidratación continua tras entrenar" },
    { nombre: "Bodegas", foto: "/images/fuentes-llenador/escenario-bodega.webp", detalle: "Agua fría para turnos largos" },
    { nombre: "Edificios", foto: "/images/fuentes-llenador/escenario-edificio.webp", detalle: "Un punto de agua para todos los pisos" },
  ],
  limite:
    "Es una fuente para ambientes de hasta 60 personas. Si son más, se arma la solución con varias fuentes.",
};

/** Especificaciones del equipo. */
export const especificaciones = [
  { etiqueta: "Capacidad", valor: "25 L/h o 6.60 GPH" },
  { etiqueta: "Llenado", valor: "Sensor automático sin contacto" },
  { etiqueta: "Material", valor: "Resistente, de acero inoxidable" },
  { etiqueta: "Enfriamiento", valor: "Compresor de alta eficiencia" },
  { etiqueta: "Flujo", valor: "Llenado rápido y uniforme" },
  { etiqueta: "Construcción", valor: "100 % libre de plomo" },
];

export type Etapa = {
  numero: string;
  nombre: string;
  especificacion: string;
  retiene: string;
  imagen: ImagenFuente;
  color: { fondo: string; texto: string };
};

export const etapas: Etapa[] = [
  {
    numero: "01",
    nombre: "Filtro de sedimento de alta calidad",
    especificacion: "5 micras",
    retiene: "Reduce arena, tierra, partículas y óxido.",
    imagen: {
      src: "/images/fuentes-llenador/etapa-1-sedimento.webp",
      alt: "Cartucho de la etapa 1 del sistema de ultrafiltración",
      width: 288,
      height: 1000,
    },
    color: { fondo: "#007FA9", texto: "#ffffff" },
  },
  {
    numero: "02",
    nombre: "Carbón activado granular (GAC) premium",
    especificacion: "3 LPM",
    retiene: "Reduce cloro, mal olor y sabor, pesticidas, VOCs y otros químicos.",
    imagen: {
      src: "/images/fuentes-llenador/etapa-2-carbon.webp",
      alt: "Cartucho de carbón activado granular del sistema de ultrafiltración",
      width: 283,
      height: 1000,
    },
    color: { fondo: "#2E8540", texto: "#ffffff" },
  },
  {
    numero: "03",
    nombre: "Filtro de sedimento de alta calidad",
    especificacion: "5 micras",
    retiene: "Reduce arena, tierra, partículas y óxido.",
    imagen: {
      src: "/images/fuentes-llenador/etapa-3-sedimento.webp",
      alt: "Cartucho de la etapa 3 del sistema de ultrafiltración",
      width: 288,
      height: 1000,
    },
    color: { fondo: "#007FA9", texto: "#ffffff" },
  },
  {
    numero: "04",
    nombre: "Membrana de ultrafiltración de alta fidelidad",
    especificacion: "Entre 0.01 y 0.1 micras · 0.5 GPM",
    retiene:
      "Intercepta impurezas muy pequeñas. Esteriliza y elimina hasta el 99.99 % de virus y bacterias, incluida la E. coli.",
    imagen: {
      src: "/images/fuentes-llenador/etapa-4-membrana.webp",
      alt: "Membrana de ultrafiltración del sistema",
      width: 309,
      height: 1400,
    },
    color: { fondo: "#0B5E4A", texto: "#ffffff" },
  },
  {
    numero: "05",
    nombre: "Postfiltro de carbón activado de calidad superior",
    especificacion: "3 LPM",
    retiene:
      "Pulidor y refinador de sabor. El resultado: agua pura en su estado natural.",
    imagen: {
      src: "/images/fuentes-llenador/etapa-5-postfiltro.webp",
      alt: "Postfiltro de carbón activado del sistema de ultrafiltración",
      width: 281,
      height: 1000,
    },
    color: { fondo: "#49C4DB", texto: "#024EA2" },
  },
];

export type Plan = {
  clave: string;
  pestana: string;
  titulo: string;
  resumen: string;
  pasos: string[];
  cta: string;
  precio: string;
  precioNota: string;
  destacado?: boolean;
  distintivo?: string;
  nota?: string;
};

export const planes: Plan[] = [
  {
    clave: "aoc",
    pestana: "Alquiler con Opción a Compra",
    titulo: "Alquiler con Opción a Compra (AOC)",
    resumen:
      "Pagas una cuota fija mensual durante 18 meses y una parte de cada pago se abona a la compra. Al terminar, la fuente es tuya. Sin depósito.",
    pasos: [
      "Prueba 10 días gratis",
      "Instalación y mantenimiento incluidos",
      "Hazla tuya al terminar los 18 meses",
    ],
    cta: "Quiero mi fuente en AOC",
    precio: "Desde $99.00/mes",
    precioNota: "+ ITBMS · Ambientes de hasta 60 personas",
    destacado: true,
    distintivo: "EXCLUSIVO HIDROTECNOS · EL MÁS POPULAR",
    nota: "Instalación y mantenimiento incluidos",
  },
  {
    clave: "suscripcion",
    pestana: "Plan de Suscripción",
    titulo: "Plan de Suscripción",
    resumen:
      "Pagas una cuota mensual por el servicio de agua pura. Nosotros nos encargamos de la instalación y del mantenimiento. Sin plazo fijo: cancelas cuando quieras.",
    pasos: [
      "Prueba 10 días gratis",
      "Instalación y mantenimiento incluidos",
      "Cancelas cuando quieras",
    ],
    cta: "Quiero suscribirme",
    precio: "Desde $75.00/mes",
    precioNota: "+ ITBMS · Ambientes de hasta 60 personas",
    nota: "Todo incluido",
  },
  {
    clave: "venta",
    pestana: "Plan de Venta",
    titulo: "Plan de Venta",
    resumen:
      "La fuente es tuya desde el primer día, con el purificador de 5 etapas incluido y garantía de 3 años. Compra para Ciudad de Panamá, Panamá Oeste y el interior del país.",
    pasos: [
      "Asesoría sin compromiso",
      "Inspección y propuesta personalizada",
      "Instalación por nuestros técnicos",
      "Protector de voltaje incluido en la compra",
    ],
    cta: "Cotizar compra",
    precio: "$849.95",
    precioNota: "Fuente con purificador de 5 etapas · + ITBMS",
    nota: "Instalación $75 + ITBMS · Mantenimiento opcional, por separado",
  },
];

/** Las cinco piezas del diferencial. */
export const diferencial = [
  {
    valor: "$0.00",
    titulo: "Hidro-Flexibilidad™",
    detalle:
      "Sin costos de entrada ni depósitos en los planes todo incluido (AOC y Suscripción).",
  },
  {
    valor: "10 días",
    titulo: "Garantía de Prueba Real",
    detalle:
      "Pruébala en tu espacio, sin costo y sin compromiso. En AOC y Suscripción.",
  },
  {
    valor: "18 meses",
    titulo: "Price Lock Guarantee",
    detalle:
      "La misma tarifa fija durante 18 meses en los planes todo incluido de AOC y Suscripción.",
  },
  {
    valor: "100 %",
    titulo: "Calidad Certificada",
    detalle:
      "Agua analizada por laboratorio acreditado y materiales con certificaciones internacionales.",
  },
  {
    valor: "Top #1",
    titulo: "Hidro-Service",
    detalle: "Técnicos propios para instalar y dar mantenimiento a tiempo, siempre.",
  },
];

/** Comparación de los tres planes. */
export const comparativa = {
  encabezados: ["Alquiler con opción a compra", "Suscripción", "Venta"],
  filas: [
    ["Pago", "Desde $99.00 al mes*", "Desde $75.00 al mes*", "$849.95, pago único*"],
    ["Duración", "18 meses", "Sin plazo fijo; cancelas cuando quieras", "No aplica"],
    [
      "¿La fuente es tuya?",
      "Sí, al terminar: abonamos el 50 % de cada pago",
      "No, es un servicio",
      "Sí, desde el primer día",
    ],
    ["Depósito", "Sin depósito", "Sin depósito", "No aplica"],
    ["Instalación", "Incluida", "Incluida", "$75 + ITBMS"],
    [
      "Inspección previa",
      "Gratis",
      "Gratis",
      "$30 en Ciudad de Panamá, $35 en Panamá Oeste",
    ],
    ["Mantenimiento y filtros", "Incluido", "Incluido", "Opcional, por separado"],
    ["Prueba de 10 días", "Sí", "Sí", "No"],
    ["Garantía de 3 años", "Sí", "Sí", "Sí"],
    [
      "Reemplazo express en 72 h",
      "Sí, por daño de compresor o defecto de fábrica importante",
      "Sí, por daño de compresor o defecto de fábrica importante",
      "Sí, por daño de compresor o defecto de fábrica importante",
    ],
    [
      "Dónde",
      "Ciudad de Panamá y Panamá Oeste",
      "Ciudad de Panamá y Panamá Oeste",
      "Ciudad de Panamá, Panamá Oeste e interior del país",
    ],
  ],
  nota:
    "Los precios no incluyen ITBMS. Plan para ambientes de hasta 60 personas. Se recomienda el plan según el espacio.",
};

/** Requisitos de instalación. */
export const instalacion = {
  requisitos: [
    {
      numero: "1",
      titulo: "Toma de agua potable",
      detalle: 'Con tubo de 3/8" y presión de al menos 40 PSI.',
    },
    {
      numero: "2",
      titulo: "Desagüe",
      detalle: "Un punto de desagüe cerca de la fuente.",
    },
    {
      numero: "3",
      titulo: "Tomacorriente",
      detalle: "110 V, 60 Hz, tipo B de 3 pines.",
    },
    {
      numero: "4",
      titulo: "Espacio libre",
      detalle: "1 metro libre frente a la fuente.",
    },
  ],
  tiempo: "La instalación toma aproximadamente 1 hora.",
  costo:
    "Incluida en AOC y Suscripción. En Venta cuesta $75 + ITBMS.",
  horario:
    "Lunes a viernes de 9:00 a. m. a 3:00 p. m. y sábados de 9:00 a. m. a 12:00 m.",
  inspeccion:
    "Si hay dudas sobre el espacio, se hace una inspección de unos 30 minutos.",
};

/** Resultados de laboratorio. */
export const laboratorio = {
  entidad: "Corporación Quality Services, S.A.",
  acreditacion: "laboratorio acreditado por el CNA, registro LE-047",
  norma: "Reglamento Técnico DGNTI-COPANIT 21-2019 de Agua Potable",
  resultados: [
    {
      valor: "Ausentes",
      parametro: "Coliformes totales y fecales",
      detalle: "Menos de 1.0 por 100 mL. Agua microbiológicamente segura.",
    },
    {
      valor: "0.14 NTU",
      parametro: "Turbiedad",
      detalle: "Agua cristalina; el límite de la norma es 1 NTU.",
    },
    {
      valor: "pH 6.86",
      parametro: "Dentro de norma",
      detalle: "El rango permitido es de 6.5 a 8.5.",
    },
    {
      valor: "Conforme",
      parametro: "Color, olor y sabor",
      detalle: "Aceptables, con los minerales naturales intactos.",
    },
  ],
  informes: ["CQS-RLA-525-25", "CQS-RLA-526-25"],
  normas: [
    {
      titulo: "Norma NSF/ANSI 42",
      detalle:
        "Los cartuchos y componentes principales usan materiales certificados bajo NSF/ANSI 42, estándar internacional para agua potable.",
    },
    {
      titulo: "Barrera contra microplásticos",
      detalle:
        "Con poros de entre 0.01 y 0.1 micras, la membrana retiene por barrera física los microplásticos y las bacterias.",
    },
    {
      titulo: "100 % libre de BPA",
      detalle:
        "Tuberías, conectores y carcasas en polipropileno grado alimentario y silicona médica.",
    },
    {
      titulo: "Fábrica con ISO 9001 e ISO 14001",
      detalle:
        "Gestión de calidad y ambiental certificadas en la fábrica de los filtros.",
    },
  ],
};

/** Preguntas frecuentes. */
export const preguntas = [
  {
    pregunta: "¿Cuántas personas pueden usar una sola fuente?",
    respuesta:
      "Una fuente cubre ambientes de hasta 60 personas, con una capacidad de 25 litros por hora. Si el espacio recibe más gente, se arma la solución con varias fuentes en lugar de forzar una sola.",
  },
  {
    pregunta: "¿El purificador viene incluido?",
    respuesta:
      "Sí. El purificador de ultrafiltración de 5 etapas se instala conectado a la fuente sin costo adicional, tanto en alquiler con opción a compra como en suscripción.",
  },
  {
    pregunta: "¿Qué necesita mi espacio para instalarla?",
    respuesta:
      'Cuatro cosas: toma de agua potable con tubo de 3/8" y al menos 40 PSI de presión, un punto de desagüe cerca, un tomacorriente de 110 V tipo B de 3 pines y un metro libre frente a la fuente.',
  },
  {
    pregunta: "¿Cuánto tarda la instalación?",
    respuesta:
      "Alrededor de una hora. Si hay dudas sobre el espacio, se agenda primero una inspección de unos 30 minutos para revisarlo antes de instalar.",
  },
  {
    pregunta: "¿Qué pasa si la fuente se daña?",
    respuesta:
      "Los planes todo incluido tienen reemplazo express en 72 horas por daño de compresor o defecto de fábrica importante, en Ciudad de Panamá y Panamá Oeste. La garantía del equipo es de 3 años.",
  },
  {
    pregunta: "¿Puedo cancelar la suscripción cuando quiera?",
    respuesta:
      "Sí. El plan de suscripción no tiene plazo fijo: se cancela cuando se decida. El alquiler con opción a compra sí corre durante 18 meses, al final de los cuales la fuente pasa a ser del cliente.",
  },
  {
    pregunta: "¿Llegan al interior del país?",
    respuesta:
      "El alquiler con opción a compra y la suscripción cubren Ciudad de Panamá y Panamá Oeste. La venta también llega al interior del país.",
  },
];

/** Cobertura por plan. */
export const coberturaPlan = {
  todoIncluido: "Ciudad de Panamá y Panamá Oeste",
  venta: "Ciudad de Panamá, Panamá Oeste e interior del país",
  horario:
    "Lunes a viernes de 9:00 a. m. a 3:00 p. m. y sábados de 9:00 a. m. a 12:00 m.",
  direccion:
    "Vía España 112, Edif. Ideal PB, Bella Vista, Ciudad de Panamá. En Hidrotecnos desde 2011.",
};
