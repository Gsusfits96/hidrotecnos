import type { Ficha } from "@/lib/fichas";
import { fichaPorModelo } from "@/lib/fichas";
import { cuotaPublicada, type Clave } from "@/lib/precios";

export type Equipo = {
  clave: Clave;
  modelo?: string;
  nombre: string;
  tecnologia?: string;
  /** Qué resuelve, en una frase. */
  resumen: string;
  /** Datos cortos para la tarjeta. */
  datos: string[];
  espacios: Espacio[];
  /** Página propia del equipo, si existe. Sin ella, la tarjeta no enlaza. */
  href?: string;
  imagen?: {
    src: string;
    alt: string;
    width: number;
    height: number;
    animada?: boolean;
  };
};

export type Espacio = "casa" | "oficina" | "alto-trafico";

export const espacios: { id: Espacio | "todos"; etiqueta: string }[] = [
  { id: "todos", etiqueta: "Todos" },
  { id: "casa", etiqueta: "Casa" },
  { id: "oficina", etiqueta: "Oficina" },
  { id: "alto-trafico", etiqueta: "Alta afluencia" },
];

export const equipos: Equipo[] = [
  {
    clave: "plumita",
    modelo: "HYI-UF-QC1-BOX-5E",
    nombre: "Plumita Cuello de Cisne",
    tecnologia: "Ultrafiltración",
    resumen:
      "El equipo de entrada de la gama. Cinco etapas de ultrafiltración bajo el fregador y un solo grifo de cuello de cisne en la encimera, sin enchufe.",
    datos: [
      "Cinco etapas de ultrafiltración",
      "No necesita electricidad: filtra con la presión de la red",
      "Salida en cuello de cisne, sobre el fregadero",
    ],
    espacios: ["casa"],
    href: "/equipos/modelos/",
    imagen: {
      src: "/images/equipos/plumita-cuello-cisne.webp",
      alt: "Sistema de filtración Hidrotecnos instalado bajo el fregador, con el grifo de cuello de cisne en la encimera",
      width: 900,
      height: 900,
    },
  },
  {
    clave: "osmosis-5-etapas",
    modelo: "HYI-RO-QC1-BOX-5E-M100",
    nombre: "Ósmosis Inversa Hidro-Super Pure",
    tecnologia: "Ósmosis inversa",
    resumen:
      "El mayor grado de filtración de la gama, en cinco etapas con membrana de 100 GPD. Se elige cuando el agua de entrada tiene un problema que la ultrafiltración no resuelve.",
    datos: [
      "Cinco etapas con membrana de ósmosis de 100 GPD",
      "Tanque de almacenamiento de 4 galones y bomba incluidos",
      "Retiene sales disueltas y metales pesados",
    ],
    espacios: ["casa"],
    href: "/equipos/modelos/",
    imagen: {
      src: "/images/equipos/osmosis-inversa.webp",
      alt: "Sistema de ósmosis inversa Hidrotecnos de cinco etapas, con tanque de almacenamiento",
      width: 900,
      height: 900,
    },
  },
  {
    clave: "ultrafiltracion-4-etapas",
    modelo: "FA-101-UF",
    nombre: "Dispensador FlowLine FA-101",
    tecnologia: "Ultrafiltración",
    resumen:
      "El equipo para donde bebe mucha gente: oficinas, colegios, bodegas y plantas. Agua fría, caliente y a temperatura ambiente, con tanques de 4, 6 y 12 litros.",
    datos: [
      "Cuatro etapas de ultrafiltración",
      "Tanques de 4 L de fría, 6 L de caliente y 12 L de ambiente",
      "30 L/h de agua fría y 15 L/h de agua caliente",
    ],
    espacios: ["oficina", "alto-trafico"],
    href: "/equipos/modelos/",
    imagen: {
      src: "/images/equipos/dispensador-flowline-fa101.webp",
      alt: "Dispensador FlowLine FA-101 de pie, en acero, con panel azul de control y tres grifos de servicio",
      width: 665,
      height: 665,
    },
  },
  {
    clave: "filtro-de-ducha",
    modelo: "Shower Filter System",
    nombre: "Filtro de Ducha Hidro-Super Pure",
    tecnologia: "Filtración de 5 etapas",
    resumen:
      "Un complemento, no un equipo de agua de bebida. Se instala entre el brazo de la ducha y el cabezal, y filtra el agua con la que uno se baña.",
    datos: [
      "Cinco etapas, de sedimento a micro-filtración anti-mineral",
      "Retiene cloro, metales pesados y sales que endurecen el agua",
      "Se contrata junto al plan mensual",
    ],
    espacios: ["casa", "oficina"],
    href: "/equipos/modelos/",
    imagen: {
      src: "/images/equipos/filtro-ducha.webp",
      alt: "Filtro de ducha Hidrotecnos enroscado al cabezal, con las capas de filtración a la vista",
      width: 784,
      height: 784,
    },
  },
  {
    clave: "fuente-de-agua",
    modelo: "HT100BFS",
    nombre: "Fuente Fountain Line",
    tecnologia: "Filtración de carbón activado",
    resumen:
      "Se vende de forma directa, fuera del modelo de suscripción. Fuente de pared con bebedero y llenador de botellas por sensor, para quien prefiere un pago único.",
    datos: [
      "8 galones por hora de agua fría",
      "Llenador por sensor, sin contacto",
      "Montaje en pared, con bandeja de acero inoxidable",
      "Protector de voltaje incluido en la compra",
    ],
    espacios: ["oficina", "alto-trafico"],
    href: "/planes/",
    imagen: {
      src: "/images/equipos/fuente-fountain-line-blanco.webp",
      alt: "Fuente de agua de pared Hidrotecnos con bebedero y llenador de botellas por sensor",
      width: 900,
      height: 900,
    },
  },

  /* ====================================================================== */
  /* Los equipos que no están en las fichas                                 */
  /* ====================================================================== */
  {
    clave: "fuente-con-pantalla",
    nombre: "Fuente Fountain Line Digital",
    resumen:
      "Fuente con panel digital y tres puntos de dispensación. Se instala en pared o sobre encimera, para espacios donde el agua se toma de paso.",
    datos: [
      "Panel digital con indicadores de estado",
      "Tres puntos de dispensación",
      "Se instala en pared o encimera",
    ],
    espacios: ["oficina", "alto-trafico"],
    href: "/fuentes-de-agua/",
    imagen: {
      src: "/images/equipos/fuente-pared-pantalla.webp",
      alt: "Fuente de agua Hidrotecnos de mostrador, en blanco, con panel digital y tres puntos de dispensación",
      width: 900,
      height: 900,
    },
  },
  {
    clave: "dispensador-mostrador-negro",
    modelo: "HT1-UFUV-QC1-BLK-4E",
    nombre: "Dispensador Ultra UV de Mostrador",
    tecnologia: "Ultrafiltración con luz UV",
    resumen:
      "Cuatro etapas de ultrafiltración con lámpara UV-LED en un mueble de 31 cm de ancho que se apoya en la encimera: las tres temperaturas sin ocupar el suelo.",
    datos: [
      "Cuatro etapas de ultrafiltración",
      "Lámpara UV-LED que se limpia sola",
      "Fría, caliente y ambiente sin ocupar el suelo",
    ],
    espacios: ["casa", "oficina"],
    imagen: {
      src: "/images/equipos/dispensador-filtros-frontales.webp",
      alt: "Dispensador Hidrotecnos de mostrador en negro, con panel de indicadores y tres grifos",
      width: 900,
      height: 900,
    },
  },
  {
    clave: "dispensador-blanco-panel",
    nombre: "Dispensador Ultra de Mostrador, Blanco Cromo",
    resumen:
      "Dispensador de mostrador en blanco, con marco cromado, panel indicador y tres grifos.",
    datos: [
      "Tres grifos: caliente, natural y frío",
      "Panel con indicadores de estado",
      "Acabado blanco con marco cromado",
    ],
    espacios: ["casa", "oficina"],
    imagen: {
      src: "/images/equipos/dispensador-panel-blanco.webp",
      alt: "Dispensador Hidrotecnos de mostrador en blanco con marco cromado y tres grifos",
      width: 900,
      height: 900,
    },
  },
  {
    clave: "dispensador-pie-color",
    modelo: "HAQF-UF-QC1-B&G-5E",
    nombre: "Dispensador Ultra de Pie",
    tecnologia: "Ultrafiltración",
    resumen:
      "Dispensador de pie con cinco etapas de ultrafiltración y las tres temperaturas, sin ocupar la encimera. Paneles laterales de hierro galvanizado de 1 mm.",
    datos: [
      "Cinco etapas de ultrafiltración",
      "Tanques de 3.5 L de fría, 1.5 L de caliente y 1 L de ambiente",
      "2 L/h de agua fría y 5 L/h de agua caliente",
    ],
    espacios: ["oficina", "alto-trafico"],
    imagen: {
      src: "/images/equipos/dispensador-haqf-piso.webp",
      alt: "Dispensador Hidrotecnos de pie en negro y gris, con tres grifos y panel de indicadores",
      width: 900,
      height: 900,
    },
  },
  {
    clave: "dispensador-con-jarra",
    nombre: "Soda Maker con sistema de ultrafiltración",
    tecnologia: "Ultrafiltración",
    resumen:
      "Dispensador con jarra de vidrio incorporada y ultrafiltración: sirve el agua en la mesa sin ir al grifo. Formato de mostrador.",
    datos: [
      "Jarra de vidrio incorporada",
      "Sistema de ultrafiltración",
      "Agua caliente y fría",
    ],
    espacios: ["casa", "oficina"],
    imagen: {
      src: "/images/equipos/dispensador-con-jarra.webp",
      alt: "Soda Maker Hidrotecnos con jarra de vidrio lateral, dos grifos y sistema de ultrafiltración",
      width: 900,
      height: 900,
    },
  },
  {
    clave: "filtracion-compacta",
    nombre: "Ósmosis Hidro-Super Pure Compacta",
    tecnologia: "Ósmosis inversa",
    resumen:
      "Cinco etapas de ósmosis en un mueble que cabe entero bajo el fregador, con los filtros accesibles desde el frontal y sin tanque exterior a la vista.",
    datos: [
      "Cinco etapas, con membrana de ósmosis inversa",
      "Filtros accesibles desde el frontal",
      "Sin tanque exterior: cabe entero en el mueble",
    ],
    espacios: ["casa"],
    imagen: {
      src: "/images/equipos/filtracion-compacta.webp",
      alt: "Sistema de ósmosis inversa Hidrotecnos de cinco etapas en formato compacto, sin tanque exterior, con los filtros a la vista",
      width: 900,
      height: 900,
    },
  },

  /* ====================================================================== */
  /* El enfriador                                                           */
  /* ====================================================================== */
  {
    clave: "chiller-ht08chill",
    modelo: "HT08CHILL",
    nombre: "Enfriador Ice Bank bajo fregadero",
    tecnologia: "Enfriamiento por banco de hielo",
    resumen:
      "Un enfriador, no un purificador. Se instala bajo el fregadero y entrega agua fría a un grifo aparte, entre 3 y 6 grados, para quien ya tiene la filtración resuelta.",
    datos: [
      "De 3 a 6 grados de agua fría",
      "30 litros por hora, unos 8 galones",
      "No filtra: se conecta a un sistema ya instalado",
      "42.8 cm de ancho por 40 de alto",
    ],
    espacios: ["casa", "oficina"],
    imagen: {
      src: "/images/equipos/chiller-ice-bank-bajo-fregadero.webp",
      alt: "Enfriador Ice Bank Hidrotecnos bajo fregadero, en carcasa clara con el lateral oscuro y sus rejillas de ventilación",
      width: 900,
      height: 900,
    },
  },
];

/** La cuota publicada de un equipo, o null si no tiene. */
export function cuotaDe(clave: Clave): string | null {
  return cuotaPublicada(clave);
}

export function fichaDe(equipo: Equipo): Ficha | undefined {
  return equipo.modelo ? fichaPorModelo(equipo.modelo) : undefined;
}

/** Los equipos que tienen ficha técnica detrás. */
export const equiposConFicha = equipos.filter((e) => fichaDe(e) !== undefined);
