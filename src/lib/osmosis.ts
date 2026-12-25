import { cuotaPublicada } from "@/lib/precios";

export type ImagenOsmosis = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type EtapaOsmosis = {
  numero: string;
  nombre: string;
  /** El dato que el cliente declara para esa etapa. */
  especificacion: string;
  /** Qué deja fuera del agua. */
  retiene: string;
  imagen: ImagenOsmosis;
  /** Color del distintivo, tal como lo usa el modelo del cliente. */
  color: { fondo: string; texto: string };
  /** Texto del distintivo cuando no es solo el número. */
  etiqueta?: string;
  /** Las etapas que se añaden solo si el cliente las pide. */
  opcional?: boolean;
};

export const etapasOsmosis: EtapaOsmosis[] = [
  {
    numero: "01",
    color: { fondo: "#007FA9", texto: "#ffffff" },
    nombre: "Sedimento de alta calidad",
    especificacion: "5 micras",
    retiene: "Arena, tierra, partículas y óxido.",
    imagen: {
      src: "/images/osmosis/etapa-1-sedimento.webp",
      alt: "Cartucho de la etapa 1 del sistema de ósmosis inversa",
      width: 288,
      height: 1000,
    },
  },
  {
    numero: "02",
    color: { fondo: "#2E8540", texto: "#ffffff" },
    nombre: "Carbón activado granular premium",
    especificacion: "3 LPM",
    retiene: "Cloro, mal olor y mal sabor, pesticidas, compuestos orgánicos volátiles y otros químicos.",
    imagen: {
      src: "/images/osmosis/etapa-2-carbon.webp",
      alt: "Cartucho de carbón activado granular del sistema de ósmosis inversa",
      width: 283,
      height: 1000,
    },
  },
  {
    numero: "03",
    color: { fondo: "#007FA9", texto: "#ffffff" },
    nombre: "Sedimento de alta calidad",
    especificacion: "1 micra",
    retiene: "Impurezas de hasta 1 micra: arena, tierra, partículas y óxido que pasaron la primera etapa.",
    imagen: {
      src: "/images/osmosis/etapa-3-sedimento.webp",
      alt: "Cartucho de la etapa 3 del sistema de ósmosis inversa",
      width: 288,
      height: 1000,
    },
  },
  {
    numero: "04",
    color: { fondo: "#0B5E4A", texto: "#ffffff" },
    etiqueta: "ETAPA 4 · EL CORAZÓN",
    nombre: "Membrana de ósmosis de alta fidelidad",
    especificacion: "12 LPH",
    retiene:
      "Sales disueltas y metales pesados. Es la etapa que define el sistema: empuja el agua a presión por poros de 0.001 a 0.0001 micras.",
    imagen: {
      src: "/images/osmosis/etapa-4-membrana.webp",
      alt: "Membrana de ósmosis inversa del sistema",
      width: 289,
      height: 1000,
    },
  },
  {
    numero: "05",
    color: { fondo: "#49C4DB", texto: "#024EA2" },
    nombre: "Postfiltro de carbón activado superior",
    especificacion: "3 LPM",
    retiene: "Elemento pulidor y refinador de sabor. Deja el agua pura y con gusto limpio.",
    imagen: {
      src: "/images/osmosis/etapa-5-postfiltro.webp",
      alt: "Postfiltro de carbón activado del sistema de ósmosis inversa",
      width: 281,
      height: 1000,
    },
  },
  {
    numero: "06",
    color: { fondo: "#ffffff", texto: "#024EA2" },
    nombre: "Postfiltro mineralizador",
    especificacion: "Opcional, 5 micras",
    retiene:
      "No filtra: añade. Incorpora de forma natural zinc, potasio, sodio y magnesio al agua ya purificada.",
    imagen: {
      src: "/images/osmosis/etapa-6-mineralizador.webp",
      alt: "Postfiltro mineralizador opcional del sistema de ósmosis inversa",
      width: 289,
      height: 1000,
    },
    opcional: true,
  },
];

export type EquipoOsmosis = {
  clave: string;
  /** Referencia de fabricante, de la ficha técnica del modelo. */
  modelo: string;
  nombre: string;
  para: string;
  resumen: string;
  datos: string[];
  /** Cuota mensual publicada, o `null` mientras no haya respaldo del cliente. */
  cuota: string | null;
  /** Plazo del plan de alquiler con opción a compra, si el cliente lo declara. */
  plazo: string | null;
  imagen: ImagenOsmosis;
  /** El que el cliente señala como el más pedido. */
  masPedido?: boolean;
};

/**
 * Los tres formatos de la línea de ósmosis.
 *
 * Los nombres ya no son descriptivos: cada uno es un modelo de fábrica con su
 * ficha técnica, y los datos salen de ahí. Antes el de mostrador enseñaba la
 * foto de un equipo de ultrafiltración porque no había ficha que dijera lo
 * contrario; ahora sí la hay, y la foto es la del HTR1, que es el de ósmosis.
 */
export const equiposOsmosis: EquipoOsmosis[] = [
  {
    clave: "plumita",
    modelo: "HYI-RO-QC1-BOX-5E-M100",
    nombre: "Plumita Cuello de Cisne",
    para: "Cocina minimalista, nada sobre el counter",
    resumen:
      "El sistema completo vive oculto bajo el fregador, con su tanque de cuatro galones, y en la encimera solo queda un grifo de cuello de cisne. Agua a temperatura ambiente.",
    datos: [
      "Membrana de 100 GPD y bomba incluida",
      "Tanque externo de 4 galones",
      "35.5 x 46.5 x 12 cm: cabe en el mueble",
      "Pantalla táctil de control",
    ],
    cuota: cuotaPublicada("osmosis-5-etapas"),
    plazo: null,
    imagen: {
      src: "/images/equipos/plumita-cuello-cisne.webp",
      alt: "Sistema de ósmosis inversa Hidrotecnos bajo el fregador, con el grifo de cuello de cisne en la encimera",
      width: 900,
      height: 900,
    },
  },
  {
    clave: "mostrador",
    modelo: "HTR1-RO-QC1-B&W-5E-M100",
    nombre: "De mostrador",
    para: "Cocinas con espacio sobre la encimera",
    resumen:
      "Equipo compacto que se apoya en el counter. Da agua fría, caliente y a temperatura ambiente, y trae bloqueo de seguridad para niños.",
    datos: [
      "Agua fría, caliente y ambiente",
      "29.1 cm de ancho y 13 kg",
      "Bloqueo de seguridad para niños",
      "Enfría 2 L/h y calienta 5 L/h",
    ],
    cuota: null,
    plazo: null,
    imagen: {
      src: "/images/equipos/dispensador-htr1-blanco.webp",
      alt: "Dispensador de ósmosis inversa Hidrotecnos de mostrador, en negro y blanco, con grifos de agua caliente, natural y fría",
      width: 900,
      height: 900,
    },
    masPedido: true,
  },
  {
    clave: "piso",
    modelo: "FOS-ROUV-QC1-B&S-5E-M100",
    nombre: "De piso",
    para: "Cocinas donde el espacio de trabajo es escaso",
    resumen:
      "Se apoya en el suelo y no ocupa ni un centímetro de la encimera. Las tres temperaturas del de mostrador, más lámpara UV y un litro por hora más de agua fría.",
    datos: [
      "Agua fría, caliente y ambiente",
      "106.3 cm de alto y 19 kg",
      "Lámpara UV-LED que se limpia sola",
      "Enfría 3 L/h y calienta 5 L/h",
    ],
    cuota: null,
    plazo: null,
    imagen: {
      src: "/images/equipos/osmosis-piso.webp",
      alt: "Dispensador de ósmosis inversa Hidrotecnos de pie, en negro y acero, con grifos de agua caliente, natural y fría",
      width: 900,
      height: 900,
    },
  },
];

/** Lo que comparten los tres equipos. */
export const comunATodos = [
  "Cinco etapas de purificación",
  "Membrana de 100 GPD",
  "Protección antimicrobiana Aegis Microbe Shield®",
];

/**
 * Comparación de las tres formas de beber agua que ofrece el cliente.
 *
 * Va sin precio a propósito: los importes de la ultrafiltración y del garrafón
 * cambian según el plan y el proveedor, y publicar una tabla de costos a medias
 * sería peor que no publicarla.
 */
export type FilaComparativa = {
  criterio: string;
  osmosis: string;
  ultrafiltracion: string;
  garrafon: string;
};

export const comparativa: FilaComparativa[] = [
  {
    criterio: "Cómo filtra",
    osmosis: "Membrana de 0.001 a 0.0001 micras, a presión",
    ultrafiltracion: "Membrana de fibra hueca, poros más abiertos",
    garrafon: "Depende del proveedor",
  },
  {
    criterio: "Cloro, olor y sabor",
    osmosis: "Sí, con etapas de carbón",
    ultrafiltracion: "Sí, con etapas de carbón",
    garrafon: "Depende del proveedor",
  },
  {
    criterio: "Bacterias y virus",
    osmosis: "Sí",
    ultrafiltracion: "Sí, hasta 99.99%",
    garrafon: "Depende del proveedor",
  },
  {
    criterio: "Sales disueltas y metales pesados",
    osmosis: "Sí, los elimina",
    ultrafiltracion: "No los elimina",
    garrafon: "Depende del proveedor",
  },
  {
    criterio: "Minerales naturales",
    osmosis: "Los reduce, con mineralizador opcional",
    ultrafiltracion: "Los conserva",
    garrafon: "Varía",
  },
  {
    criterio: "Qué necesita para instalarse",
    osmosis: "Agua, enchufe y 50 PSI de presión",
    ultrafiltracion: "Agua y, salvo la Plumita, enchufe",
    garrafon: "Ninguna",
  },
  {
    criterio: "Cargar y almacenar botellones",
    osmosis: "Nunca",
    ultrafiltracion: "Nunca",
    garrafon: "Siempre",
  },
  {
    criterio: "Costo mensual",
    osmosis: "Cuota fija, según el plan",
    ultrafiltracion: "Cuota fija, según el plan",
    garrafon: "Variable según consumo",
  },
  {
    criterio: "Ideal para",
    osmosis:
      "Máxima pureza; agua de pozo o cisterna; zonas con tuberías antiguas o metales pesados",
    ultrafiltracion:
      "Agua de red o de tanque de reserva; quien prefiere conservar los minerales",
    garrafon: "Lugares sin conexión de agua",
  },
];

/** Resultados del informe de laboratorio que el cliente cita. */
export type ResultadoLaboratorio = {
  valor: string;
  parametro: string;
  detalle: string;
};

export const resultadosLaboratorio: ResultadoLaboratorio[] = [
  {
    valor: "Ausentes",
    parametro: "Coliformes totales y fecales",
    detalle: "Menos de 1.0 por 100 mL. Agua microbiológicamente segura.",
  },
  {
    valor: "70 mg/L",
    parametro: "Sólidos disueltos totales",
    detalle: "El límite de la norma es 500 mg/L.",
  },
  {
    valor: "0.14 NTU",
    parametro: "Turbiedad",
    detalle: "Agua cristalina; el límite es 1 NTU. Olor y sabor aceptables.",
  },
  {
    valor: "Conforme",
    parametro: "Metales pesados",
    detalle: "Plomo, arsénico, mercurio, níquel, hierro y aluminio dentro de norma.",
  },
];

export const laboratorio = {
  entidad: "Corporación Quality Services, S.A.",
  acreditacion: "laboratorio acreditado por el CNA, registro LE-047",
  norma: "Reglamento Técnico DGNTI-COPANIT 21-2019 de Agua Potable",
  informes: ["CQS-RLA-525-25", "CQS-RLA-526-25", "CQS-RLA-121-26"],
  normasTecnicas: [
    {
      titulo: "NSF/ANSI 58 y 42",
      detalle:
        "La membrana de poliamida y los cartuchos se fabrican bajo NSF/ANSI 58, el estándar internacional para ósmosis inversa, y NSF/ANSI 42 para materiales en contacto con agua potable.",
    },
    {
      titulo: "Barrera contra microplásticos",
      detalle:
        "Con poros de 0.0001 micras, la membrana retiene por barrera física los microplásticos y nanoplásticos, que son mucho más grandes.",
    },
    {
      titulo: "Libre de BPA",
      detalle:
        "Tuberías, conectores y tanque en polipropileno grado alimentario y silicona médica. No pasan olores ni sabores al agua.",
    },
    {
      titulo: "Protección HidroShield™",
      detalle:
        "Aegis Microbe Shield®, registrado por la EPA de Estados Unidos, en grifos y botones de dispensación.",
    },
  ],
};

/** Las cinco piezas del diferencial que el cliente declara. */
export const diferencial = [
  {
    valor: "$0.00",
    titulo: "Hidro-Flexibilidad™",
    detalle: "Sin costos de entrada, sin depósitos, sin permanencia obligatoria.",
  },
  {
    valor: "10 días",
    titulo: "Garantía de prueba real",
    detalle: "Se prueba en el propio espacio, sin costo y sin compromiso.",
  },
  {
    valor: "24 meses",
    titulo: "Price Lock Guarantee",
    detalle: "La misma tarifa fija por al menos 24 meses, sin sorpresas.",
  },
  {
    valor: "100%",
    titulo: "Calidad certificada",
    detalle:
      "Agua analizada por laboratorio acreditado, conforme a la norma de agua potable de Panamá.",
  },
  {
    valor: "Top #1",
    titulo: "Hidro-Service",
    detalle: "Partes, piezas y técnicos propios: mantenimientos a tiempo, siempre.",
  },
];

export const requisitosInstalacion = [
  {
    numero: "1",
    titulo: "Una toma de agua",
    detalle:
      "Una conexión de agua potable o de pozo, normalmente debajo del fregador de la cocina. La ficha pide 50 PSI de presión mínima.",
  },
  {
    numero: "2",
    titulo: "Un enchufe cerca",
    detalle:
      "Los tres formatos piden 110 V a 60 Hz. La Plumita, además, lleva bomba incluida; los otros dos no la declaran.",
  },
  {
    numero: "3",
    titulo: "Buena presión",
    detalle:
      "Al abrir la llave del fregador el agua debe caer con fuerza. Se valida con un video de cinco segundos.",
  },
];

/** Las situaciones de agua que el cliente describe como más frecuentes. */
export const problemasDeAgua = [
  {
    titulo: "Tanque de reserva del edificio",
    detalle:
      "Casi todos los edificios y casas almacenan agua en un tanque que no siempre se limpia. Ahí se acumulan sedimento, barro y mal sabor.",
  },
  {
    titulo: "Tuberías antiguas",
    detalle:
      "En zonas con tuberías viejas, como Panamá Pacífico y áreas cercanas, el agua puede arrastrar óxido y metales pesados.",
  },
  {
    titulo: "Agua de pozo o cisterna",
    detalle:
      "El agua subterránea varía mucho y a veces sale turbia. Para pozo o cisterna, la ósmosis inversa es la opción indicada.",
  },
  {
    titulo: "Sabor a cloro y garrafones",
    detalle:
      "Si el agua de la llave sabe a cloro y todavía se cargan garrafones, el purificador se paga con lo que se deja de comprar.",
  },
];

/**
 * Preguntas frecuentes.
 *
 * Cada respuesta se apoya en algo que la presentación del cliente ya afirma.
 * No se añaden plazos, precios ni garantías que no estén en ese documento.
 */
export const preguntasFrecuentes = [
  {
    pregunta: "¿Qué diferencia hay entre ósmosis inversa y ultrafiltración?",
    respuesta:
      "La membrana. La de ósmosis tiene poros de 0.001 a 0.0001 micras y trabaja a presión, así que retiene también las sales disueltas y los metales pesados. La de ultrafiltración tiene poros más abiertos y conserva los minerales, pero deja pasar esas sales. Las dos son buenas; la elección depende de qué traiga el agua de entrada.",
  },
  {
    pregunta: "¿La ósmosis inversa le quita los minerales al agua?",
    respuesta:
      "Los reduce, porque la membrana también retiene las sales disueltas. Si se prefiere el agua remineralizada, se añade un postfiltro mineralizador que incorpora de forma natural zinc, potasio, sodio y magnesio. No se añade nada líquido ni químico.",
  },
  {
    pregunta: "¿Sirve para agua de pozo o de cisterna?",
    respuesta:
      "Sí, y es justo el caso donde más se nota la diferencia. El agua subterránea varía mucho y a veces sale turbia o con metales; la membrana de ósmosis es la que los retiene. Para agua de red o de tanque de reserva, la ultrafiltración suele bastar.",
  },
  {
    pregunta: "¿Qué necesita la instalación?",
    respuesta:
      "Una conexión de agua debajo del fregador y un enchufe cerca, con 50 PSI de presión mínima. Las tres fichas de la línea declaran que no hace falta desagüe. La instalación la hace el equipo técnico del cliente y ronda los 50 minutos, con los materiales incluidos.",
  },
  {
    pregunta: "¿Se puede instalar si la casa es alquilada?",
    respuesta:
      "Sí. La Plumita y el equipo de mostrador requieren un orificio de 1/4 de pulgada en el fregador o en el sobre. Al mudarse se desinstala y se coloca un tapón de acero inoxidable que queda como de fábrica.",
  },
  {
    pregunta: "¿Cada cuánto se cambian los filtros?",
    respuesta:
      "Cada seis meses, y el mantenimiento está incluido en los planes de servicio. El cliente tiene técnicos y repuestos propios, así que el cambio no depende de un tercero.",
  },
  {
    pregunta: "¿Cuánta agua entrega el sistema?",
    respuesta:
      "La membrana es de 100 GPD y la etapa de ósmosis produce 12 litros por hora. Es la capacidad pensada para una casa; para oficinas o mayor demanda hay equipos de otra capacidad y conviene pedir una cotización.",
  },
];

/**
 * La franja de confianza del héroe.
 *
 * Son los cuatro datos que resuelven «¿esta gente existe?» antes de leer nada
 * más: desde cuándo, si la instalación cuesta, qué mantenimiento incluye y si
 * hay un tercero que respalde el agua. El modelo los pone justo debajo del
 * héroe, en una ficha blanca sobre el azul claro de la sección.
 */
export const confianzaHeroe = [
  {
    titulo: "Desde 2011",
    detalle: "Miles de equipos instalados en Panamá",
  },
  {
    titulo: "Instalación gratis",
    detalle: "Con técnicos propios",
  },
  {
    titulo: "Mantenimiento cada 6 meses",
    detalle: "Cambio de filtros incluido",
  },
  {
    titulo: "Analizado en laboratorio",
    detalle: "Acreditado CNA · norma COPANIT 21-2019",
  },
];

export type PlanOsmosis = {
  clave: string;
  /** Texto de la pestaña. */
  pestana: string;
  titulo: string;
  resumen: string;
  pasos: string[];
  cta: string;
  href: string;
  /** Distintivo opcional sobre el título. */
  distintivo?: string;
  /** Cuota mensual, o null mientras no haya respaldo. */
  cuota: string | null;
  /** Nota pequeña bajo el botón. */
  nota?: string;
  imagen: ImagenOsmosis;
};

export const planesOsmosis: PlanOsmosis[] = [
  {
    clave: "suscripcion",
    pestana: "Plan de Suscripción",
    titulo: "Plan de Suscripción",
    resumen:
      "Pagas una cuota mensual por el servicio de agua pura. Nosotros nos encargamos del equipo y del mantenimiento preventivo cada 6 meses.",
    pasos: ["Elige tu equipo", "Lo instalamos gratis", "Disfruta; nosotros lo mantenemos"],
    cta: "Quiero suscribirme",
    href: "/planes/suscripcion/",
    cuota: null,
    imagen: {
      src: "/images/equipos/dispensador-htr1-blanco.webp",
      alt: "Dispensador de ósmosis inversa Hidrotecnos de mostrador, en negro y blanco, con tres grifos",
      width: 900,
      height: 900,
    },
  },
  {
    clave: "alquiler",
    pestana: "Alquiler con Opción a Compra",
    titulo: "Alquiler con Opción a Compra",
    resumen:
      "Pagas una cuota fija mensual y el 50% de cada pago se abona a la compra. Al final del plazo, el equipo es tuyo al 100%.",
    pasos: [
      "Elige tu equipo",
      "Instalación gratis y mantenimiento incluido",
      "Hazlo 100% tuyo",
    ],
    cta: "Quiero mi ósmosis en alquiler",
    href: "/planes/alquiler-opcion-a-compra/",
    distintivo: "EXCLUSIVO HIDROTECNOS",
    /*
     * Este plan sí lleva cifra, y es la misma que la tarjeta del equipo al que
     * corresponde.
     *
     * Antes iba en `null` y la pestaña decía «A cotizar» mientras la tarjeta de
     * la Plumita, tres bloques más arriba en la misma página, enseñaba $29.95.
     * Dos páginas del sitio no se contradecían; se contradecía una sola consigo
     * misma. La cifra sale de `precios.ts`, que es la tabla auditada, así que si
     * el cliente cambia el anuncio se cambia en un solo sitio.
     */
    cuota: cuotaPublicada("osmosis-5-etapas"),
    nota: "Precios más ITBMS. Referencia para hogar.",
    imagen: {
      src: "/images/equipos/osmosis-inversa.webp",
      alt: "Sistema de ósmosis inversa Hidrotecnos de cinco etapas con tanque de almacenamiento",
      width: 900,
      height: 900,
    },
  },
  {
    clave: "venta",
    pestana: "Plan de Venta",
    titulo: "Plan de Venta",
    resumen:
      "El equipo es tuyo desde el primer día, con planes de servicio y mantenimiento para que siempre funcione como nuevo.",
    pasos: [
      "Asesoría sin compromiso",
      "Compra e instalación gratis",
      "Plan de mantenimiento opcional",
    ],
    cta: "Cotizar compra",
    href: "/planes/venta/",
    cuota: null,
    imagen: {
      src: "/images/osmosis/gama-completa.webp",
      alt: "Los tres equipos de ósmosis inversa de Hidrotecnos: plumita cuello de cisne, mostrador y piso",
      width: 1500,
      height: 500,
    },
  },
];
