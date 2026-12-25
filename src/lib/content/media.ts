import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Imágenes locales.
 *
 * El sitio ya no depende del WordPress del cliente para servir sus imágenes:
 * las que el contenido usa están en `public/images/`, y este módulo traduce las
 * direcciones originales a su ruta local.
 *
 * El manifiesto lo genera `audit/trae_imagenes.py`, que descarga solo lo que el
 * contenido referencia (82 archivos) y no los 212 de la biblioteca completa,
 * porque el resto son recursos del editor de páginas que ya no se usan.
 */

export type MediaManifestEntry = {
  path: string;
  width: number | null;
  height: number | null;
  bytes: number;
  original_bytes: number;
  usada_en: string[];
  /** El archivo migrado es un GIF animado: no debe pasar por el optimizador. */
  animada?: boolean;
};

let cache: Map<string, MediaManifestEntry> | null = null;

function manifest(): Map<string, MediaManifestEntry> {
  if (cache) return cache;
  const file = join(process.cwd(), "content", "media-manifest.json");
  try {
    const raw = JSON.parse(readFileSync(file, "utf-8")) as Record<string, MediaManifestEntry>;
    cache = new Map(Object.entries(raw));
  } catch {
    // Sin manifiesto el sitio sigue funcionando: las imágenes se quedan
    // apuntando a su origen. Es preferible a romper la compilación.
    cache = new Map();
  }
  return cache;
}

/** Dirección original → ruta local. Devuelve la original si no está en el manifiesto. */
export function resolveLocalImage(url: string): string {
  return manifest().get(url)?.path ?? url;
}

/**
 * Si la imagen es un GIF animado migrado a WebP.
 *
 * next/image aplana las imágenes animadas al optimizarlas, así que estas deben
 * servirse sin optimizar (`unoptimized`). Se deduce de la URL original (.gif)
 * y del manifiesto, por si el campo se declara de forma explícita.
 */
export function esAnimada(url: string): boolean {
  const entrada = manifest().get(url);
  if (entrada?.animada === true) return true;
  return /\.gif(?:[?#]|$)/i.test(url);
}

/** Dimensiones declaradas, para evitar saltos de diseño al cargar. */
export function imageSize(url: string): { width?: number; height?: number } {
  const entry = manifest().get(url);
  if (!entry?.width || !entry?.height) return {};
  return { width: entry.width, height: entry.height };
}

export type RewriteReport = {
  html: string;
  /** Imágenes que se resolvieron a una ruta local. */
  resueltas: number;
  /** Imágenes referenciadas que no están en el manifiesto. */
  sin_resolver: string[];
  /** Imágenes del cuerpo que venían sin texto alternativo. */
  sin_alt: number;
};

/**
 * Reescribe las imágenes del cuerpo editorial.
 *
 * Tres cosas que hace falta corregir en el HTML que llega de WordPress:
 *
 *  1. `srcset` y `sizes` apuntan a variantes de tamaño del WordPress original
 *     (`foto-300x200.jpg`) que no se descargaron. Si se dejaran, el navegador
 *     elegiría una de esas variantes y las imágenes no cargarían.
 *  2. `src` apunta al dominio del cliente. Se traduce a la ruta local.
 *  3. Faltan `width`, `height` y carga diferida. Sin dimensiones, cada imagen
 *     que aparece desplaza el contenido y empeora la estabilidad visual, que es
 *     una de las tres métricas de Core Web Vitals.
 */
export function rewriteBodyImages(html: string): RewriteReport {
  let resueltas = 0;
  const sinResolver: string[] = [];
  let sinAlt = 0;

  const out = html.replace(/<img\b([^>]*?)\/?>/gi, (whole, attrs: string) => {
    const srcMatch = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (!srcMatch) return whole;

    const original = srcMatch[1];
    const local = resolveLocalImage(original);
    if (local === original) {
      if (original.includes("/wp-content/uploads/")) sinResolver.push(original);
      return whole;
    }
    resueltas += 1;

    const size = imageSize(original);

    // Quedarse con todo menos los atributos que hay que reemplazar.
    let limpio = attrs
      .replace(/\bsrc\s*=\s*["'][^"']*["']/i, "")
      .replace(/\bsrcset\s*=\s*["'][^"']*["']/i, "")
      .replace(/\bsizes\s*=\s*["'][^"']*["']/i, "")
      .replace(/\bwidth\s*=\s*["'][^"']*["']/i, "")
      .replace(/\bheight\s*=\s*["'][^"']*["']/i, "")
      .replace(/\bloading\s*=\s*["'][^"']*["']/i, "")
      .replace(/\bdecoding\s*=\s*["'][^"']*["']/i, "")
      .trim();

    const tieneAlt = /\balt\s*=\s*["']/i.test(limpio);
    if (!tieneAlt) {
      // Una imagen sin alt es inválida y deja a un lector de pantalla sin nada
      // que anunciar. Se marca como decorativa, que es la degradación honesta:
      // inventar una descripción sería peor.
      limpio += ' alt=""';
      sinAlt += 1;
    }

    const dims =
      size.width && size.height
        ? ` width="${size.width}" height="${size.height}"`
        : "";

    const ordenados = [
      `src="${local}"`,
      dims.trim(),
      limpio,
      'loading="lazy"',
      'decoding="async"',
    ]
      .filter(Boolean)
      .join(" ");

    return `<img ${ordenados} />`;
  });

  return { html: out, resueltas, sin_resolver: sinResolver, sin_alt: sinAlt };
}

/** Resumen del manifiesto, para el informe de control de calidad. */
export function manifestSummary(): {
  total: number;
  bytes: number;
  original_bytes: number;
  sin_dimensiones: number;
} {
  const entries = [...manifest().values()];
  return {
    total: entries.length,
    bytes: entries.reduce((n, e) => n + e.bytes, 0),
    original_bytes: entries.reduce((n, e) => n + e.original_bytes, 0),
    sin_dimensiones: entries.filter((e) => !e.width || !e.height).length,
  };
}
