import type { Espacio } from "@/lib/equipos";

export type Dato = {
  etiqueta: string;
  valor: string;
};

export type LineaFicha = "ultra" | "osmosis" | "alto-trafico" | "complemento";

export const lineas: { id: LineaFicha; etiqueta: string; detalle: string }[] = [
  {
    id: "ultra",
    etiqueta: "Línea Ultra",
    detalle:
      "Hidro Ultra Pure System. Ultrafiltración, con o sin luz ultravioleta, en formato de mostrador, de pie o de plumita.",
  },
  {
    id: "osmosis",
    etiqueta: "Línea Ósmosis",
    detalle:
      "Hidro Super Pure Reverse Osmosis System. Cinco etapas con membrana de ósmosis de 100 GPD.",
  },
  {
    id: "alto-trafico",
    etiqueta: "Alto tráfico",
    detalle:
      "FlowLine y Fountain Line. Para donde bebe mucha gente y el equipo trabaja todo el día.",
  },
  {
    id: "complemento",
    etiqueta: "Complementos",
    detalle: "Piezas que se instalan con el equipo principal y no lo sustituyen.",
  },
];

export type Ficha = {
  /** Referencia del fabricante, tal como la imprime la ficha. */
  modelo: string;
  /** Línea de producto a la que pertenece. */
  linea: LineaFicha;
  /** Serie comercial, cuando la ficha la nombra. */
  serie?: string;
  /**
   * El nombre del sistema de purificación, tal como lo imprime la ficha.
   *
   * Es el nombre comercial que el cliente sí tiene: la ficha no bautiza cada
   * mueble por separado, pero sí dice qué sistema lleva dentro, y ese nombre va
   * serigrafiado en el equipo. Se publica literal, salvo la errata de la ficha
   * de la Plumita de ósmosis, que escribe «Omsosis» y se corrige aquí.
   */
  sistema?: string;
  /** Nombre con el que se publica en el sitio. */
  nombre: string;
  /** Formato del equipo, en las palabras de la ficha. */
  tipo: string;
  /** Tecnología de filtración declarada. */
  tecnologia: string;
  /** Etapas de filtración, o null cuando la ficha no las numera. */
  etapas: number | null;
  /** Tren de filtros en el orden en que el agua los atraviesa. */
  filtros?: string;
  /** Temperaturas que entrega. */
  temperaturas: string;
  /** Una frase: qué es y para quién. */
  resumen: string;
  /** El dato que lo separa de sus hermanos de línea. */
  distintivo: string;
  /** Dónde encaja. */
  espacios: Espacio[];
  /** Medidas, capacidades y consumo. */
  especificaciones: Dato[];
  /** Lo que hace falta antes de instalarlo. */
  requisitos: Dato[];
  /** Sellos que la ficha imprime. */
  certificaciones: string[];
  /** Fotografía de producto, cuando existe un derivado publicado. */
  imagen?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
};

/* ======================================================================== */
/* Línea Ultra: ultrafiltración                                            */
/* ======================================================================== */

const ULTRA: Ficha[] = [
  {
    modelo: "HYI-UF-QC1-BOX-5E",
    sistema: "Hidro Ultra Pure System 5-Stage Filtration",
    linea: "ultra",
    nombre: "Plumita Cuello de Cisne de ultrafiltración",
    tipo: "Plumita Cuello de Cisne",
    tecnologia: "Ultrafiltración",
    etapas: 5,
    filtros: "PP + CTO + PP + UF + T33",
    temperaturas: "Ambiente",
    resumen:
      "El equipo que no necesita electricidad. Se instala bajo el fregador y en la encimera solo queda el grifo de cuello de cisne.",
    distintivo:
      "Es el único de los equipos de bebida que no lleva enchufe: filtra por presión de la red, así que no consume nada y no depende de un tomacorriente.",
    espacios: ["casa"],
    especificaciones: [
      { etiqueta: "Dimensiones (ancho x alto x fondo)", valor: "33 x 37 x 12 cm" },
      { etiqueta: "Peso", valor: "3.6 kg" },
      { etiqueta: "Temperaturas", valor: "Ambiente" },
      { etiqueta: "Sistema de purificación", valor: "Hidro Ultra Pure System 5-Stage Filtration" },
      { etiqueta: "Filtros", valor: "PP + CTO + PP + UF + T33" },
      { etiqueta: "Precisión de filtrado", valor: "0.01 a 0.1 micras" },
      { etiqueta: "Volumen neto de agua", valor: "2,000 L" },
      { etiqueta: "Flujo de dispensación", valor: "1.5 L/min" },
      { etiqueta: "Protección antimicrobiana", valor: "Aegis Microbe Shield" },
      { etiqueta: "Material", valor: "Plástico resistente, ABS grado alimenticio" },
      { etiqueta: "Color", valor: "Blanco" },
    ],
    requisitos: [
      { etiqueta: "Suministro de poder", valor: "No requerido" },
      { etiqueta: "Suministro de agua", valor: "Agua potable" },
      { etiqueta: "Conexión de agua", valor: "Tubo flexible de 1/4 pulgada" },
      { etiqueta: "Presión mínima", valor: "30 PSI" },
      { etiqueta: "Desagüe", valor: "No requerido" },
      { etiqueta: "Temperatura del agua de entrada", valor: "5 °C a 38 °C" },
    ],
    certificaciones: [],
    imagen: {
      src: "/images/equipos/plumita-ultrafiltracion.webp",
      alt: "Sistema de ultrafiltración Hidrotecnos de cinco etapas en formato de caja, con los filtros a la vista",
      width: 900,
      height: 900,
    },
  },
  {
    modelo: "HAQF-UF-QC1-B&G-5E",
    sistema: "Hidro Ultra Pure System 5-Stage Filtration",
    linea: "ultra",
    nombre: "Dispensador Ultra de Pie",
    tipo: "Pedestal",
    tecnologia: "Ultrafiltración",
    etapas: 5,
    filtros: "PP + CTO + PP + UF + T33",
    temperaturas: "Fría, caliente y ambiente",
    resumen:
      "Dispensador de pie para oficina, con cinco etapas de ultrafiltración y las tres temperaturas. No ocupa la encimera.",
    distintivo:
      "Su tren de filtros es el mismo que el de la Plumita de ultrafiltración (PP, CTO, PP, UF y T33), en un mueble de pie que da las tres temperaturas y no ocupa la encimera. Sus dos etapas de sedimento son de 5 micras, como las de la Plumita.",
    espacios: ["oficina", "alto-trafico"],
    especificaciones: [
      { etiqueta: "Dimensiones (ancho x alto x fondo)", valor: "34.5 x 104 x 29 cm" },
      { etiqueta: "Peso", valor: "19 kg" },
      { etiqueta: "Temperaturas", valor: "Fría, caliente y ambiente" },
      { etiqueta: "Sistema de purificación", valor: "Hidro Ultra Pure System 5-Stage Filtration" },
      { etiqueta: "Filtros", valor: "PP + CTO + PP + UF + T33" },
      { etiqueta: "Precisión de filtrado", valor: "0.01 a 0.1 micras" },
      { etiqueta: "Tanque de agua fría", valor: "3.5 L" },
      { etiqueta: "Tanque de agua caliente", valor: "1.5 L" },
      { etiqueta: "Tanque de agua ambiente", valor: "1 L" },
      { etiqueta: "Capacidad de enfriamiento", valor: "2 L/h" },
      { etiqueta: "Capacidad de calentamiento", valor: "5 L/h" },
      { etiqueta: "Flujo de dispensación", valor: "1.6 L/min" },
      { etiqueta: "Temperatura objetivo", valor: "5 °C fría, 40 °C caliente" },
      { etiqueta: "Consumo eléctrico", valor: "90 W fría, 500 W caliente" },
      { etiqueta: "Altura del área de dispensación", valor: "19 cm" },
      { etiqueta: "Material", valor: "Plástico ABS grado alimenticio y hierro galvanizado de 1 mm" },
      { etiqueta: "Color", valor: "Negro y gris" },
    ],
    requisitos: [
      { etiqueta: "Suministro de poder", valor: "110 V, 60 Hz" },
      { etiqueta: "Suministro de agua", valor: "Agua potable" },
      { etiqueta: "Enchufe", valor: "Tipo B, tres pines" },
      { etiqueta: "Ventilación", valor: "100 cm de espacio libre" },
      { etiqueta: "Conexión de agua", valor: "Tubo flexible de 1/4 pulgada" },
      { etiqueta: "Presión mínima", valor: "30 PSI" },
      { etiqueta: "Desagüe", valor: "No requerido" },
    ],
    certificaciones: ["NSF", "ANSI", "RoHS", "ISO 9001"],
    imagen: {
      src: "/images/equipos/dispensador-haqf-piso.webp",
      alt: "Dispensador de pie Hidrotecnos de ultrafiltración, en negro y gris, con grifos de agua caliente, natural y fría",
      width: 900,
      height: 900,
    },
  },
  {
    modelo: "HT1-UFUV-QC1-BLK-4E",
    sistema: "Hidro Ultra Pure System 4-Stage Filtration",
    linea: "ultra",
    nombre: "Dispensador Ultra UV de Mostrador",
    tipo: "Mostrador",
    tecnologia: "Ultrafiltración con luz UV",
    etapas: 4,
    filtros: "PP + CTO + UF + T33",
    temperaturas: "Fría, caliente y ambiente",
    resumen:
      "Formato de mostrador con esterilización UV: las tres temperaturas sin ocupar el suelo, en 31 cm de ancho.",
    distintivo:
      "Cuatro etapas en lugar de cinco, a cambio de un formato de mostrador de 31 cm de ancho y una lámpara UV-LED que se limpia sola.",
    espacios: ["casa", "oficina"],
    especificaciones: [
      { etiqueta: "Dimensiones (ancho x alto x fondo)", valor: "31 x 49 x 47.7 cm" },
      { etiqueta: "Peso", valor: "13 kg" },
      { etiqueta: "Temperaturas", valor: "Fría, caliente y ambiente" },
      { etiqueta: "Sistema de purificación", valor: "Hidro Ultra Pure System 4-Stage Filtration" },
      { etiqueta: "Filtros", valor: "PP + CTO + UF + T33" },
      { etiqueta: "Precisión de filtrado", valor: "0.01 a 0.1 micras" },
      { etiqueta: "Protección UV", valor: "Hidro UV-LED Self-Clean" },
      { etiqueta: "Tanque de agua fría", valor: "3.5 L" },
      { etiqueta: "Tanque de agua caliente", valor: "1.5 L" },
      { etiqueta: "Tanque de agua ambiente", valor: "1 L" },
      { etiqueta: "Capacidad de enfriamiento", valor: "2 L/h" },
      { etiqueta: "Capacidad de calentamiento", valor: "5 L/h" },
      { etiqueta: "Flujo de dispensación", valor: "1.6 L/min" },
      { etiqueta: "Temperatura objetivo", valor: "5 °C fría, 40 °C caliente" },
      { etiqueta: "Consumo eléctrico", valor: "90 W fría, 500 W caliente" },
      { etiqueta: "Altura del área de dispensación", valor: "18 cm" },
      { etiqueta: "Bloqueo de seguridad para niños", valor: "Sí, botón rojo" },
      { etiqueta: "Material", valor: "Plástico ABS grado alimenticio" },
      { etiqueta: "Color", valor: "Negro titanium" },
    ],
    requisitos: [
      { etiqueta: "Suministro de poder", valor: "110 V, 60 Hz" },
      { etiqueta: "Suministro de agua", valor: "Agua potable" },
      { etiqueta: "Enchufe", valor: "Tipo B, tres pines" },
      { etiqueta: "Ventilación", valor: "10 cm de espacio libre" },
      { etiqueta: "Conexión de agua", valor: "Tubo flexible de 1/4 pulgada" },
      { etiqueta: "Presión mínima", valor: "30 PSI" },
      { etiqueta: "Desagüe", valor: "No requerido" },
    ],
    certificaciones: ["NSF", "ANSI", "RoHS", "ISO 9001"],
    imagen: {
      src: "/images/equipos/dispensador-filtros-frontales.webp",
      alt: "Dispensador de mostrador Hidrotecnos en negro, con panel de indicadores y tres grifos",
      width: 900,
      height: 900,
    },
  },
];

/* ======================================================================== */
/* Línea Ósmosis: cinco etapas con membrana de 100 GPD                     */
/* ======================================================================== */

const OSMOSIS: Ficha[] = [
  {
    modelo: "HYI-RO-QC1-BOX-5E-M100",
    sistema: "Hidro Super Pure Reverse Osmosis System 5-Stage Filtration",
    linea: "osmosis",
    nombre: "Ósmosis Hidro-Super Pure de Cuello de Cisne",
    tipo: "Plumita Cuello de Cisne",
    tecnologia: "Ósmosis inversa",
    etapas: 5,
    filtros: "PP + CTO + PP + RO + T33",
    temperaturas: "Ambiente",
    resumen:
      "La misma salida de cuello de cisne, con membrana de ósmosis y tanque de cuatro galones debajo del fregador.",
    distintivo:
      "Lleva bomba y tanque de almacenamiento, así que necesita enchufe. A cambio retiene sales disueltas y metales pesados, que la ultrafiltración deja pasar.",
    espacios: ["casa"],
    especificaciones: [
      { etiqueta: "Dimensiones (ancho x alto x fondo)", valor: "35.5 x 46.5 x 12 cm" },
      { etiqueta: "Peso", valor: "11.5 kg" },
      { etiqueta: "Temperaturas", valor: "Ambiente" },
      { etiqueta: "Sistema de purificación", valor: "Hidro Super Pure Reverse Osmosis System 5-Stage Filtration" },
      { etiqueta: "Filtros", valor: "PP + CTO + PP + RO + T33" },
      { etiqueta: "Precisión de filtrado", valor: "0.001 a 0.0001 micras" },
      { etiqueta: "Membrana de ósmosis", valor: "100 GPD" },
      { etiqueta: "Tanque externo", valor: "4 galones" },
      { etiqueta: "Bomba", valor: "Incluida" },
      { etiqueta: "Volumen neto de agua", valor: "2,000 L" },
      { etiqueta: "Flujo de dispensación", valor: "1.5 L/min" },
      { etiqueta: "Control", valor: "Pantalla táctil (Smart Touch Screen)" },
      { etiqueta: "Material", valor: "Plástico ABS grado alimenticio, panel de vidrio templado" },
      { etiqueta: "Color", valor: "Blanco" },
    ],
    requisitos: [
      { etiqueta: "Suministro de poder", valor: "110 V, 60 Hz" },
      { etiqueta: "Suministro de agua", valor: "Agua potable o de pozo" },
      { etiqueta: "Conexión de agua", valor: "Tubo flexible de 1/4 pulgada" },
      { etiqueta: "Presión mínima", valor: "50 PSI" },
      { etiqueta: "Desagüe", valor: "No requerido" },
      { etiqueta: "Temperatura del agua de entrada", valor: "5 °C a 38 °C" },
    ],
    certificaciones: ["NSF", "ANSI", "RoHS", "ISO 9001"],
    imagen: {
      src: "/images/equipos/osmosis-inversa.webp",
      alt: "Sistema de ósmosis inversa Hidrotecnos de cinco etapas, con tanque de almacenamiento",
      width: 900,
      height: 900,
    },
  },
  {
    modelo: "HTR1-RO-QC1-B&W-5E-M100",
    sistema: "Hidro Super Pure Reverse Osmosis System 5-Stage Filtration",
    linea: "osmosis",
    nombre: "Ósmosis Hidro-Super Pure de Mostrador",
    tipo: "Mostrador",
    tecnologia: "Ósmosis inversa",
    etapas: 5,
    filtros: "PP + CTO + PP + RO + T33",
    temperaturas: "Fría, caliente y ambiente",
    resumen:
      "Equipo de mostrador con membrana de ósmosis: las tres temperaturas sin tanque externo a la vista y sin ocupar el suelo.",
    distintivo:
      "Es la ósmosis que se apoya en la encimera: 13 kg de peso y 29.1 cm de ancho, sin tanque externo a la vista. La de pie, en cambio, pasa del metro de alto.",
    espacios: ["casa", "oficina"],
    especificaciones: [
      { etiqueta: "Dimensiones (ancho x alto x fondo)", valor: "29.1 x 50.5 x 48.5 cm" },
      { etiqueta: "Peso", valor: "13 kg" },
      { etiqueta: "Temperaturas", valor: "Fría, caliente y ambiente" },
      { etiqueta: "Sistema de purificación", valor: "Hidro Super Pure Reverse Osmosis System 5-Stage Filtration" },
      { etiqueta: "Filtros", valor: "PP + CTO + PP + RO + T33" },
      { etiqueta: "Precisión de filtrado", valor: "0.001 a 0.0001 micras" },
      { etiqueta: "Membrana de ósmosis", valor: "100 GPD" },
      { etiqueta: "Tanque de agua fría", valor: "3.5 L" },
      { etiqueta: "Tanque de agua caliente", valor: "1.5 L" },
      { etiqueta: "Tanque de agua ambiente", valor: "1 L" },
      { etiqueta: "Capacidad de enfriamiento", valor: "2 L/h" },
      { etiqueta: "Capacidad de calentamiento", valor: "5 L/h" },
      { etiqueta: "Flujo de dispensación", valor: "1.6 L/min" },
      { etiqueta: "Temperatura objetivo", valor: "5 °C fría, 40 °C caliente" },
      { etiqueta: "Consumo eléctrico", valor: "90 W fría, 500 W caliente" },
      { etiqueta: "Altura del área de dispensación", valor: "18 cm" },
      { etiqueta: "Bloqueo de seguridad para niños", valor: "Sí, botón rojo" },
      { etiqueta: "Material", valor: "Plástico ABS grado alimenticio" },
      { etiqueta: "Color", valor: "Negro y blanco" },
    ],
    requisitos: [
      { etiqueta: "Suministro de poder", valor: "110 V, 60 Hz" },
      { etiqueta: "Suministro de agua", valor: "Agua potable o de pozo" },
      { etiqueta: "Enchufe", valor: "Tipo B, tres pines" },
      { etiqueta: "Ventilación", valor: "100 cm de espacio libre" },
      { etiqueta: "Conexión de agua", valor: "Tubo flexible de 1/4 pulgada" },
      { etiqueta: "Presión mínima", valor: "50 PSI" },
      { etiqueta: "Desagüe", valor: "No requerido" },
    ],
    certificaciones: ["NSF", "ANSI", "RoHS", "ISO 9001"],
    imagen: {
      src: "/images/equipos/dispensador-htr1-blanco.webp",
      alt: "Dispensador de ósmosis inversa Hidrotecnos de mostrador, en negro y blanco, con tres grifos",
      width: 900,
      height: 900,
    },
  },
  {
    modelo: "FOS-ROUV-QC1-B&S-5E-M100",
    sistema: "Hidro Super Pure Reverse Osmosis System 5-Stage Filtration",
    linea: "osmosis",
    nombre: "Ósmosis Hidro-Super Pure de Pie con Luz UV",
    tipo: "Pedestal",
    tecnologia: "Ósmosis inversa con luz UV",
    etapas: 5,
    filtros: "PP + CTO + PP + RO + T33",
    temperaturas: "Fría, caliente y ambiente",
    resumen:
      "La ósmosis de pie: cinco etapas, tanque de cuatro galones y esterilización UV, para donde el agua de entrada no es confiable.",
    distintivo:
      "Es el que más enfría de los dos que dan agua fría: 3 L/h frente a los 2 L/h del de mostrador. Y es el único de la línea que suma la lámpara UV-LED a las cinco etapas.",
    espacios: ["oficina", "alto-trafico"],
    especificaciones: [
      { etiqueta: "Dimensiones (ancho x alto x fondo)", valor: "35.8 x 106.3 x 33.9 cm" },
      { etiqueta: "Peso", valor: "19 kg" },
      { etiqueta: "Temperaturas", valor: "Fría, caliente y ambiente" },
      { etiqueta: "Sistema de purificación", valor: "Hidro Super Pure Reverse Osmosis System 5-Stage Filtration" },
      { etiqueta: "Filtros", valor: "PP + CTO + PP + RO + T33" },
      { etiqueta: "Precisión de filtrado", valor: "0.001 a 0.0001 micras" },
      { etiqueta: "Membrana de ósmosis", valor: "100 GPD" },
      { etiqueta: "Tanque externo", valor: "4 galones" },
      { etiqueta: "Protección UV", valor: "Hidro UV-LED Self-Clean" },
      { etiqueta: "Tanque de agua fría", valor: "3.5 L" },
      { etiqueta: "Tanque de agua caliente", valor: "1.5 L" },
      { etiqueta: "Tanque de agua ambiente", valor: "1 L" },
      { etiqueta: "Capacidad de enfriamiento", valor: "3 L/h" },
      { etiqueta: "Capacidad de calentamiento", valor: "5 L/h" },
      { etiqueta: "Flujo de dispensación", valor: "1.6 L/min" },
      { etiqueta: "Temperatura objetivo", valor: "5 °C fría, 40 °C caliente" },
      { etiqueta: "Consumo eléctrico", valor: "100 W fría, 420 W caliente" },
      { etiqueta: "Altura del área de dispensación", valor: "19 cm" },
      { etiqueta: "Bloqueo de seguridad para niños", valor: "Sí, botón rojo" },
      { etiqueta: "Material", valor: "Plástico ABS grado alimenticio y acero inoxidable" },
      { etiqueta: "Color", valor: "Negro y plata" },
    ],
    requisitos: [
      { etiqueta: "Suministro de poder", valor: "110 V, 60 Hz" },
      { etiqueta: "Suministro de agua", valor: "Agua potable o de pozo" },
      { etiqueta: "Enchufe", valor: "Tipo B, tres pines" },
      { etiqueta: "Ventilación", valor: "100 cm de espacio libre" },
      { etiqueta: "Conexión de agua", valor: "Tubo flexible de 1/4 pulgada" },
      { etiqueta: "Presión mínima", valor: "50 PSI" },
      { etiqueta: "Desagüe", valor: "No requerido" },
    ],
    certificaciones: ["NSF", "ANSI", "RoHS", "ISO 9001"],
    imagen: {
      src: "/images/equipos/osmosis-piso.webp",
      alt: "Dispensador de ósmosis inversa Hidrotecnos de pie, en negro y acero, con tres grifos",
      width: 900,
      height: 900,
    },
  },
];

/* ======================================================================== */
/* Alto tráfico                                                            */
/* ======================================================================== */

const ALTO_TRAFICO: Ficha[] = [
  {
    modelo: "FA-101-UF",
    sistema: "FlowLine Series",
    linea: "alto-trafico",
    serie: "FlowLine Series",
    nombre: "Dispensador FlowLine FA-101",
    tipo: "Pedestal",
    tecnologia: "Ultrafiltración",
    etapas: 4,
    filtros: "Sedimento 5 micras + carbón granular + membrana UF + postfiltro de carbón",
    temperaturas: "Fría, caliente y ambiente",
    resumen:
      "El equipo para donde no se puede acabar el agua: tanques de 4, 6 y 12 litros y área amplia para llenar botellas.",
    distintivo:
      "Es el que más agua caliente entrega de toda la gama, 15 litros por hora por encima de 90 °C, y el único con tanque de ambiente de 12 litros.",
    espacios: ["oficina", "alto-trafico"],
    especificaciones: [
      { etiqueta: "Dimensiones (ancho x alto x fondo)", valor: "41 x 127 x 42 cm" },
      { etiqueta: "Peso", valor: "15.7 kg en vacío" },
      { etiqueta: "Temperaturas", valor: "Fría, caliente y ambiente" },
      { etiqueta: "Sistema de purificación", valor: "Ultrafiltración de 4 etapas" },
      { etiqueta: "Etapas", valor: "4" },
      { etiqueta: "Precisión de filtrado", valor: "0.01 micras en la membrana" },
      { etiqueta: "Tanque de agua fría", valor: "4 L" },
      { etiqueta: "Tanque de agua caliente", valor: "6 L" },
      { etiqueta: "Tanque de agua ambiente", valor: "12 L" },
      { etiqueta: "Capacidad de refrigeración", valor: "30 L/h por debajo de 10 °C" },
      { etiqueta: "Capacidad de calentamiento", valor: "15 L/h por encima de 90 °C" },
      { etiqueta: "Consumo eléctrico", valor: "210 W fría, 750 W caliente" },
      { etiqueta: "Consumo anual", valor: "438 kWh/año" },
      { etiqueta: "Color", valor: "Acero inoxidable" },
    ],
    requisitos: [
      { etiqueta: "Suministro de poder", valor: "110 a 120 V, 60 Hz" },
      { etiqueta: "Conexión de agua", valor: "Tubo flexible de 1/2 pulgada" },
      { etiqueta: "Temperatura ambiente", valor: "10 °C a 43 °C" },
      { etiqueta: "Protección", valor: "Contra choques eléctricos y sobrecorriente" },
    ],
    certificaciones: ["NSF", "CE", "ISO 9001", "UL", "Water Quality"],
  },
  {
    modelo: "HT100BFS",
    sistema: "Fountain Line Series",
    linea: "alto-trafico",
    serie: "Fountain Line Series",
    nombre: "Fuente Fountain Line con Llenador de Botellas",
    tipo: "Fuente de pared",
    tecnologia: "Filtración de carbón activado granular",
    etapas: 1,
    filtros: "Carbón activado granular (GAC)",
    temperaturas: "Fría",
    resumen:
      "Fuente de pared con bebedero y llenador por sensor: cada persona llena su botella sin tocar nada.",
    distintivo:
      "El llenador se activa por sensor sin contacto y se apaga solo a los 20 segundos. Es la única fuente de la gama con certificación ADA y con contador de botellas salvadas (GreenTicker).",
    espacios: ["oficina", "alto-trafico"],
    especificaciones: [
      { etiqueta: "Dimensiones (ancho x alto x fondo)", valor: "470 x 1003 x 480 mm" },
      { etiqueta: "Peso", valor: "82 lb" },
      { etiqueta: "Capacidad", valor: "8.0 galones por hora" },
      { etiqueta: "Temperatura", valor: "10 °C (50 °F)" },
      { etiqueta: "Consumo eléctrico", valor: "50 W" },
      { etiqueta: "Filtrado", valor: "Carbón activado granular (GAC): reduce cloro, mal olor y sabor" },
      { etiqueta: "Activación del llenador", valor: "Sensores sin contacto, apagado automático a los 20 segundos" },
      { etiqueta: "Gabinete", valor: "Acero inoxidable 304, acabado electro-galvanizado color plata" },
      { etiqueta: "Bandeja", valor: "Acero inoxidable 304 con desagüe integrado" },
      { etiqueta: "Montaje", valor: "Pared" },
      { etiqueta: "Uso", valor: "Interior" },
    ],
    requisitos: [
      { etiqueta: "Suministro de poder", valor: "110 V, 60 Hz" },
      { etiqueta: "Presión de alimentación", valor: "0.1 a 0.35 MPa" },
      { etiqueta: "Presión de funcionamiento", valor: "0.4 a 0.6 MPa" },
      { etiqueta: "Filtración externa", valor: "Permitida y recomendada" },
    ],
    certificaciones: ["ADA", "CE", "UL"],
  },
  {
    modelo: "HT08CHILL",
    linea: "alto-trafico",
    nombre: "Enfriador Ice Bank bajo fregadero",
    tipo: "Bajo fregadero",
    tecnologia: "Enfriamiento por banco de hielo",
    etapas: null,
    temperaturas: "Fría",
    resumen:
      "Un enfriador, no un purificador: se instala bajo el fregadero y entrega agua fría a un grifo aparte.",
    distintivo:
      "No filtra. Es la pieza que se añade cuando ya hay un sistema de filtración y lo que falta es agua fría de verdad, entre 3 y 6 °C.",
    espacios: ["casa", "oficina"],
    especificaciones: [
      { etiqueta: "Dimensiones (ancho x alto x fondo)", valor: "22.8 x 40 x 42.8 cm" },
      { etiqueta: "Peso", valor: "20 kg" },
      { etiqueta: "Temperaturas", valor: "Fría" },
      { etiqueta: "Sistema de purificación", valor: "No incluido: filtración externa" },
      { etiqueta: "Tecnología de enfriamiento", valor: "Banco de hielo (Ice Bank)" },
      { etiqueta: "Tanque de agua fría", valor: "3 L" },
      { etiqueta: "Capacidad de enfriamiento", valor: "30 L/h (8 galones por hora)" },
      { etiqueta: "Temperatura del agua fría", valor: "3 °C a 6 °C" },
      { etiqueta: "Consumo eléctrico", valor: "182 W" },
      { etiqueta: "Tanque", valor: "Acero inoxidable SUS 304 grado alimenticio" },
      { etiqueta: "Carcasa", valor: "Acero inoxidable, color plata" },
      { etiqueta: "Aislamiento", valor: "EPS" },
      { etiqueta: "Compatibilidad", valor: "Tanques presurizados y no presurizados" },
      { etiqueta: "Uso", valor: "Exclusivo en interior" },
    ],
    requisitos: [
      { etiqueta: "Suministro de poder", valor: "110 V, 60 Hz" },
      { etiqueta: "Suministro de agua", valor: "Agua potable" },
      { etiqueta: "Enchufe", valor: "Tipo B, tres pines" },
      { etiqueta: "Conexión de agua", valor: "Conexión rápida de 1/4 pulgada" },
      { etiqueta: "Presión de entrada", valor: "0.1 a 0.35 MPa (15 a 50 PSI)" },
      { etiqueta: "Temperatura ambiente", valor: "5 °C a 38 °C" },
    ],
    certificaciones: [],
  },
];

/* ======================================================================== */
/* Complementos                                                            */
/* ======================================================================== */

const COMPLEMENTOS: Ficha[] = [
  {
    modelo: "Shower Filter System",
    sistema: "Hidro-Super Pure System Shower Filter System",
    linea: "complemento",
    nombre: "Filtro de Ducha Hidro-Super Pure",
    tipo: "Filtro de ducha",
    tecnologia: "Filtración en cinco etapas",
    etapas: 5,
    filtros:
      "Sedimento + carbón activado granular + membrana de ultra-purificación + purificación activa y metales pesados + micro-filtración anti-mineral",
    temperaturas: "Agua de ducha",
    resumen:
      "Se enrosca entre el brazo de la ducha y el cabezal. No es agua de bebida: filtra el agua con la que uno se baña.",
    distintivo:
      "La ficha no declara caudal, presión ni medidas, así que aquí tampoco. Lo que sí declara son las cinco etapas y qué retiene cada una.",
    espacios: ["casa", "oficina"],
    especificaciones: [
      { etiqueta: "Sistema", valor: "Hidro-Super Pure System Shower Filter System" },
      { etiqueta: "Etapas", valor: "5" },
      { etiqueta: "Etapa 1", valor: "Sedimento: reduce arena, tierra, partículas y óxido" },
      { etiqueta: "Etapa 2", valor: "Carbón activado granular: reduce cloro, mal olor y sabor, pesticidas y compuestos orgánicos volátiles" },
      { etiqueta: "Etapa 3", valor: "Membrana de ultra-purificación: barrera de esterilización del agua" },
      { etiqueta: "Etapa 4", valor: "Purificación activa: elimina metales pesados" },
      { etiqueta: "Etapa 5", valor: "Micro-filtración anti-mineral: elimina sales minerales dañinas y dureza" },
      { etiqueta: "Montaje", valor: "Rosca estándar entre el brazo y el cabezal de ducha" },
    ],
    requisitos: [],
    certificaciones: [],
  },
];

export const fichas: Ficha[] = [...ULTRA, ...OSMOSIS, ...ALTO_TRAFICO, ...COMPLEMENTOS];

/** Las fichas de una línea, en el orden en que se publican. */
export function fichasDeLinea(linea: LineaFicha): Ficha[] {
  return fichas.filter((f) => f.linea === linea);
}

/** Una ficha por referencia de fabricante. */
export function fichaPorModelo(modelo: string): Ficha | undefined {
  return fichas.find((f) => f.modelo === modelo);
}

/**
 * Las etapas, contadas.
 *
 * La ficha del llenador declara un solo filtro de carbón y la del enfriador no
 * declara ninguno, porque no filtra. Contarlas como cero o como una es una
 * decisión de lectura, así que se resuelve aquí y no en cada página.
 */
export function resumenEtapas(ficha: Ficha): string {
  if (ficha.etapas === null) return "Sin filtración propia";
  if (ficha.etapas === 1) return "1 etapa";
  return `${ficha.etapas} etapas`;
}
