/** Impuesto de Transferencia de Bienes Muebles y Servicios. */
export const IMPUESTO = "ITBMS";

export type PrecioPublicado = {
  /**
   * Clave estable que enlaza la tarifa con la ficha del equipo.
   *
   * Es un tipo y no un texto libre a propósito: si una página pide la cuota de
   * un equipo que no está en la tabla, TypeScript lo corta en la compilación
   * en vez de publicar una página sin precio sin que nadie se entere.
   */
  clave: Clave;
  /** Nombre del equipo tal como lo publica el cliente. */
  equipo: string;
  /** Importe en dólares estadounidenses, sin impuesto. */
  importe: string;
  /** Cómo se cobra: cuota mensual o pago único. */
  periodo: "mes" | "pago único";
  /** Plan al que corresponde la cifra. */
  plan: string;
  /** Condición que cambia el importe, si la publicación la menciona. */
  condicion?: string;
  /** Enlace interno al equipo, cuando tiene página propia en el sitio. */
  href?: string;
  /** Publicaciones del volcado que respaldan el importe. */
  publicaciones: number[];
};

export type Clave =
  | "plumita"
  | "osmosis-5-etapas"
  | "dispensador-ultrafiltracion"
  | "ultrafiltracion-4-etapas"
  | "fuente-de-agua"
  | "filtro-de-ducha"
  /*
   * Equipos que existen en la vitrina pero no tienen tarifa publicada.
   *
   * Se declaran aquí para que la ficha del equipo sea de un tipo cerrado y no
   * de un `string` suelto: así sigue habiendo una lista de todo lo que se
   * publica. No aparecen en `preciosPublicados` a propósito, porque el cliente
   * no ha publicado una cuota para ellos, y la tarjeta dice «Al cotizar» en vez
   * de inventar un importe.
   */
  | "fuente-con-pantalla"
  | "dispensador-mostrador-negro"
  | "dispensador-blanco-panel"
  | "dispensador-pie-color"
  | "dispensador-con-jarra"
  | "filtracion-compacta"
  | "chiller-ht08chill";

export const preciosPublicados: PrecioPublicado[] = [
  {
    clave: "plumita",
    equipo: "Plumita Cuello de Cisne, ultrafiltración",
    importe: "$19.95",
    periodo: "mes",
    plan: "Alquiler con opción a compra",
    href: "/equipos/modelos/",
    publicaciones: [2, 3],
  },
  {
    clave: "osmosis-5-etapas",
    equipo: "Sistema de ósmosis inversa Hidro-Super Pure, 5 etapas",
    importe: "$29.95",
    periodo: "mes",
    plan: "Alquiler con opción a compra",
    href: "/equipos/modelos/",
    publicaciones: [1, 5],
  },
  {
    clave: "dispensador-ultrafiltracion",
    equipo:
      "Dispensador con ultrafiltración integrada, agua fría, caliente y ambiente",
    importe: "$29.95",
    periodo: "mes",
    plan: "Alquiler con opción a compra",
    href: "/equipos/modelos/",
    publicaciones: [9, 14],
  },
  {
    clave: "ultrafiltracion-4-etapas",
    equipo: "Dispensador FlowLine FA-101, agua fría, caliente y ambiente",
    importe: "$34.95",
    periodo: "mes",
    plan: "Alquiler con opción a compra",
    href: "/equipos/modelos/",
    publicaciones: [6, 7],
  },
  {
    clave: "ultrafiltracion-4-etapas",
    equipo: "El mismo dispensador FlowLine FA-101",
    importe: "$37.37",
    periodo: "mes",
    plan: "Alquiler con opción a compra",
    condicion: "Residentes de Panamá Pacífico",
    publicaciones: [10],
  },
  {
    clave: "fuente-de-agua",
    equipo: "Fuente Fountain Line",
    importe: "$699.00",
    periodo: "pago único",
    plan: "Venta directa",
    href: "/planes/venta/",
    publicaciones: [8],
  },
  {
    clave: "filtro-de-ducha",
    equipo: "Filtro de Ducha Hidro-Super Pure",
    importe: "$3.95",
    periodo: "mes",
    plan: "Complemento del plan mensual",
    condicion: "$2.95 por unidad si se añaden dos o más",
    publicaciones: [12],
  },
];

/**
 * Cuota publicada de un equipo, ya escrita para la web.
 *
 * Concatena las variantes cuando el cliente publica más de una cifra para el
 * mismo sistema: no elige la que más conviene, las muestra todas con su
 * condición. Ocultar la variante sería lo fácil y sería mentir por omisión.
 */
export function cuotaPublicada(clave: Clave): string | null {
  const filas = preciosPublicados.filter((p) => p.clave === clave);
  if (filas.length === 0) return null;
  return filas
    .map((p) => {
      const unidad = p.periodo === "mes" ? "al mes" : "en pago único";
      const cond = p.condicion ? `, ${p.condicion.toLowerCase()}` : "";
      return `${p.importe} + ${IMPUESTO} ${unidad}${cond}`;
    })
    .join(" · ");
}

/** Cuota mínima publicada, para cuando hay que hablar de «desde». */
export const cuotaMinima = "$19.95";
