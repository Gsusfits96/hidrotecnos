import { readFileSync } from "node:fs";
import { join } from "node:path";

export const developer = {
  nombre: "Nexgenpixels",
  url: "https://nexgenpixels.com",
  /** Cómo se muestra en el pie y en la consola. */
  dominio: "nexgenpixels.com",
  descripcion: "Desarrollo web y producto digital",
} as const;

/** Cuenta las redirecciones heredadas declaradas. */
function contarRedirecciones(): number {
  try {
    const file = join(process.cwd(), "content", "redirects.json");
    return (JSON.parse(readFileSync(file, "utf-8")) as unknown[]).length;
  } catch {
    return 0;
  }
}

/**
 * Cuenta los artículos publicados: rutas distintas, no entradas del mapa.
 *
 * Hay que contarlo así por un caso real: dos artículos heredados
 * («resenas-llenadores-automaticos» y su duplicado) apuntan a la misma ruta y se
 * fusionan en uno solo. Contar entradas del mapa daría 77; contar las que no
 * están marcadas como fusionadas daría 75. El número verdadero es 76, porque las
 * dos ocupan un solo hueco.
 */
function contarArticulos(): number {
  try {
    const file = join(process.cwd(), "content", "migration-map.json");
    const mapa = JSON.parse(readFileSync(file, "utf-8")) as {
      posts: { new_path: string | null }[];
    };
    const rutas = new Set(
      mapa.posts.map((p) => p.new_path).filter((r): r is string => Boolean(r)),
    );
    return rutas.size;
  } catch {
    return 0;
  }
}

let articulosCache: number | null = null;
let redireccionesCache: number | null = null;

export function datosDelSitio(): { articulos: number; redirecciones: number } {
  articulosCache ??= contarArticulos();
  redireccionesCache ??= contarRedirecciones();
  return { articulos: articulosCache, redirecciones: redireccionesCache };
}

/**
 * Aviso de seguridad para quien abre la consola.
 *
 * Es el mensaje que publican las grandes plataformas, y no es cortesía: existe
 * un fraude extendido (el «self-XSS») en el que alguien convence a un usuario
 * para que pegue código en la consola «para desbloquear algo». El daño se lo
 * lleva el usuario, no el sitio. Un aviso aquí corta ese intento.
 *
 * Si no se quiere, se quita borrando esta constante y su uso en ConsoleCredits.
 */
export const MENSAJE_SEGURIDAD = [
  "Alto.",
  "",
  "Esto es una consola para desarrolladores. Si alguien te pidió que copiaras y pegaras",
  "algo aquí (para desbloquear algo, para «ganar» un equipo o para ver una oferta) es",
  "una estafa, y va contra ti.",
  "",
  "Ni Hidrotecnos ni nexgenpixels.com te van a pedir eso. Nunca.",
].join("\n");

export function fichaTecnicaDelSitio(): string {
  const { articulos, redirecciones } = datosDelSitio();

  return [
    `Sitio Next.js con ${articulos} artículos y ${redirecciones} redirecciones heredadas.`,
    "Contenido y datos en el repositorio: el sitio no depende de ningún CMS.",
  ].join("\n");
}

/** Línea del pie. */
export function creditoDelPie(): string {
  return `Sitio diseñado y desarrollado por ${developer.nombre}`;
}
