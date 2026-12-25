import type { Metadata } from "next";

import { site } from "@/lib/site";

/**
 * Reglas de título para buscadores.
 *
 * El problema que resuelve: los títulos de los 76 artículos vienen del contenido
 * del cliente y rondan los 50 caracteres. Con el sufijo de marca completo
 * (« | Hidrotecnos Panamá», 22 caracteres) más de 70 páginas pasaban de 60, y
 * Google corta por ahí. Un título cortado pierde justo el final, que es donde
 * estaba la marca: se pagaba el coste de tenerla sin que llegara a verse.
 *
 * La regla es explícita y medible: si cabe, se añade la marca; si no cabe, se
 * usa el título solo, recortado a la longitud útil. Se prefiere el título
 * completo sin marca a un título con marca cortado a la mitad.
 */

/** Sufijo corto. « | Hidrotecnos Panamá» costaba 8 caracteres más. */
export const SUFIJO_MARCA = " | Hidrotecnos";

/** Longitud a partir de la cual los buscadores suelen recortar. */
export const LIMITE_TITULO = 60;

/** Recorta en un límite de palabra, sin puntos suspensivos. */
function recortarEnPalabra(texto: string, limite: number): string {
  if (texto.length <= limite) return texto;
  const corte = texto.slice(0, limite);
  const ultimoEspacio = corte.lastIndexOf(" ");
  // Si no hay ningún espacio razonable, se corta tal cual.
  return (ultimoEspacio > limite * 0.6 ? corte.slice(0, ultimoEspacio) : corte).trimEnd();
}

/**
 * Devuelve el título final, con marca si cabe.
 *
 * Se usa con `title: { absolute: … }` para saltarse la plantilla del layout: el
 * resultado de esta función ya es el título completo.
 */
export function tituloSeo(texto: string): string {
  const limpio = texto.replace(/\s+/g, " ").trim();
  if (!limpio) return "Hidrotecnos Panamá";

  if (limpio.length + SUFIJO_MARCA.length <= LIMITE_TITULO) {
    return `${limpio}${SUFIJO_MARCA}`;
  }
  return recortarEnPalabra(limpio, LIMITE_TITULO);
}

/**
 * Metadata social: Open Graph y Twitter Card.
 *
 * Por qué está centralizada y no escrita página por página.
 *
 * Antes cada página armaba su propio objeto `openGraph` a mano. El resultado se
 * midió: 111 páginas sin imagen (al compartir el enlace salía un recuadro), 110
 * sin `og:site_name`, porque Next reemplaza el objeto entero en vez de
 * fusionarlo con el del layout, y 110 con el `twitter:title` genérico del
 * layout, porque ninguna definía `twitter` y heredaban la misma frase.
 *
 * Ninguno de esos fallos rompía la compilación ni se veía en el navegador. Se
 * ven al compartir el enlace, que es justo cuando ya no se puede corregir.
 *
 * Aquí se construye una vez, completa, y `audit/audita_metadata.py` comprueba
 * en el HTML compilado que cada página la lleva entera.
 */
export const IMAGEN_SOCIAL = {
  url: "/images/og-default.png",
  width: 1200,
  height: 630,
  alt: "Hidrotecnos: purificadores y fuentes de agua en Panamá",
} as const;

export type DatosSociales = {
  /** Título para la tarjeta. Puede ser más corto que el de la pestaña. */
  titulo: string;
  descripcion: string;
  /** Ruta interna, empezando y terminando en barra. */
  ruta: string;
  tipo?: "website" | "article";
  /** Imagen propia de la página. Si falta, se usa la de marca. */
  imagen?: { url: string; alt: string; width?: number; height?: number };
  publicado?: string;
  modificado?: string;
};

/**
 * Devuelve `openGraph` y `twitter` completos para una página.
 *
 * Se devuelven las dos juntas a propósito: separarlas es lo que permitió que
 * diez páginas se quedaran sin tarjeta de Twitter sin que nadie lo notara.
 */
export function metadatosSociales(
  datos: DatosSociales,
): Pick<Metadata, "openGraph" | "twitter"> {
  const imagen = datos.imagen ?? IMAGEN_SOCIAL;
  const tipo = datos.tipo ?? "website";

  const fechas =
    tipo === "article" && (datos.publicado || datos.modificado)
      ? { publishedTime: datos.publicado, modifiedTime: datos.modificado }
      : {};

  return {
    openGraph: {
      type: tipo,
      title: datos.titulo,
      description: datos.descripcion,
      url: `${site.url}${datos.ruta}`,
      siteName: site.name,
      locale: "es_PA",
      images: [imagen],
      ...fechas,
    },
    twitter: {
      card: "summary_large_image",
      title: datos.titulo,
      description: datos.descripcion,
      images: [imagen.url],
    },
  };
}
