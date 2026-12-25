import { site } from "@/lib/site";
import type { GroupId } from "@/lib/site";
import {
  addHeadingIds,
  demoteHeadings,
  extraerFaq,
  htmlToText,
  rewriteLegacyLinks,
  sanitizeEditorialHtml,
} from "@/lib/content/migration";
import { legacyToNew, slugToGroup, deletedLegacyPaths } from "@/lib/content/migration";
import { aplicarEditorial } from "@/lib/content/editorial";
import type { ContentIssue, ContentItem, Media } from "@/lib/content/types";
import { esAnimada, resolveLocalImage, rewriteBodyImages } from "@/lib/content/media";
import { audienceForSlug } from "@/lib/audiences";

/**
 * Forma cruda tal como la devuelve la API REST de WordPress, y la
 * normalización a `ContentItem`.
 *
 * Las dos fuentes (WordPress en vivo y el export local) producen exactamente
 * la misma forma, así que comparten este único normalizador. Si algún día se
 * cambia de origen, solo hay que respetar estos tipos.
 */

export type WpRendered = { rendered: string };

export type WpPost = {
  id: number;
  slug: string;
  date: string;
  modified: string;
  link: string;
  title: WpRendered;
  excerpt: WpRendered;
  content: WpRendered;
  featured_media?: number;
  categories?: number[];
  tags?: number[];
};

export type WpMedia = {
  id: number;
  slug: string;
  link: string;
  title: WpRendered;
  alt_text?: string;
  caption?: WpRendered;
  description?: WpRendered;
  mime_type?: string;
  source_url?: string;
  media_details?: { width?: number; height?: number };
};

export type MediaIndex = Map<number, Media>;

export function buildMediaIndex(rows: WpMedia[]): MediaIndex {
  const index: MediaIndex = new Map();
  for (const m of rows) {
    if (!m.source_url) continue;
    index.set(m.id, {
      id: m.id,
      // La imagen destacada es una de las que ya están en public/images/: el
      // sitio no depende del WordPress del cliente para servirla.
      url: resolveLocalImage(m.source_url),
      alt: (m.alt_text ?? "").trim(),
      width: m.media_details?.width,
      height: m.media_details?.height,
      mimeType: m.mime_type,
      animada: esAnimada(m.source_url ?? ""),
      needsAlt: !(m.alt_text ?? "").trim(),
    });
  }
  return index;
}

/** Ruta pública a partir del enlace absoluto que devuelve WordPress. */
export function legacyPathOf(link: string): string {
  try {
    return new URL(link).pathname;
  } catch {
    return `/${link.replace(/^\/+/, "")}`;
  }
}

/**
 * Páginas heredadas que la arquitectura nueva ya sirve por otra vía, y que por
 * tanto no deben volver a publicarse desde WordPress.
 *
 * Sin esta lista, la página «home» de WordPress reaparecía como
 * /recursos/home/, un duplicado exacto de la portada nueva, y competía con ella
 * en los resultados de búsqueda.
 */
const REPLACED_BY_NEW_ARCHITECTURE = new Set([
  "/", // la portada nueva sustituye a la página «home» de WordPress
  "/gracias/", // la página de confirmación nueva sustituye a «respuesta»
  "/hidrotecnos/contacto/", // la página de contacto nueva sustituye a «contacto»
  /**
   * La de oficina también se sustituye, y no por gusto: su contenido llegaba
   * inservible desde la API (128 shortcodes de Divi sin procesar) y la página
   * publicaba un aviso de reescritura. Ahora la sirve una página escrita a mano
   * en placeholders/curated. La redirección desde /oficina/ sigue apuntando aquí.
   */
  "/soluciones/oficina/",
  /**
   * La página de fuentes también se sustituye. La anterior llegaba con el HTML
   * de Divi sin procesar: se leía, pero no se entendía, y su marcado heredado
   * era el que desbordaba en móvil. Ahora la sirve una página escrita para ese
   * contenido, con los mismos datos del cliente.
   */
  "/equipos/fuentes-touchless/",
]);

function withTrailingSlash(path: string): string {
  if (path === "/") return path;
  return path.endsWith("/") ? path : `${path}/`;
}

/**
 * Calcula la ruta nueva de un elemento.
 *
 * Para el contenido heredado sale del mapa de migración, que es la única
 * fuente con la asignación de grupo por artículo. Para contenido publicado
 * después de la migración (sin entrada en el mapa) se usa el grupo que declara
 * WordPress, y si no hay ninguno, «recursos».
 */
export function resolvePath(
  legacyPath: string,
  slug: string,
  legacyMap: Map<string, string>,
  slugGroups: Map<string, string>,
  hubForGroup: (g: GroupId) => string,
): { path: string; group?: GroupId } {
  const mapped = legacyMap.get(withTrailingSlash(legacyPath));
  if (mapped) {
    const group = slugGroups.get(legacyPath) as GroupId | undefined;
    return { path: mapped, group };
  }
  const group = (slugGroups.get(legacyPath) as GroupId | undefined) ?? "recursos";
  return { path: `${hubForGroup(group)}${slug}/`, group };
}

/**
 * Shortcodes de Divi. El editor visual guarda el contenido como shortcodes y
 * el front-end de WordPress los procesa al servir la página.
 *
 * El problema: la API REST NO siempre los procesa. En este sitio, la página
 * /oficina/ devuelve «content.rendered» con 128 shortcodes en crudo y solo 89
 * etiquetas HTML: es decir, texto ilegible en vez de contenido. Se detectó al
 * medir el HTML compilado: esa página salía como la más pesada de todas, con
 * 87 KB, porque estaba publicando la sopa de shortcodes tal cual.
 */
const DIVI_SHORTCODE = /\[\/?et_pb[^\]]*\]/g;

/** A partir de este número de shortcodes se considera que el cuerpo no sirvió. */
const UNSERVICEABLE_THRESHOLD = 20;

type ShortcodeOutcome = { html: string; issues: ContentIssue[] };

function handleShortcodes(html: string): ShortcodeOutcome {
  const found = html.match(DIVI_SHORTCODE)?.length ?? 0;
  if (found === 0) return { html, issues: [] };

  const stripped = html.replace(DIVI_SHORTCODE, "");

  if (found >= UNSERVICEABLE_THRESHOLD) {
    // Evita exponer los códigos de Divi cuando el editor no los ha procesado.
    return { html: "", issues: ["contenido-sin-renderizar"] };
  }

  return { html: stripped, issues: ["shortcodes-residuales"] };
}

export function normalizeItem(
  post: WpPost,
  media: MediaIndex,
  hubForGroup: (g: GroupId) => string,
  kind: "post" | "page",
): ContentItem | null {
  const legacyPath = legacyPathOf(post.link);
  const { path, group } = resolvePath(
    legacyPath,
    post.slug,
    legacyToNew(),
    slugToGroup(),
    hubForGroup,
  );

  // Contenido que el mapa marca para no publicar (el post de ejemplo de
  // WordPress, por ejemplo). Se comprueba aquí y no en el camino por defecto,
  // porque sin esta guarda acababa publicado bajo «recursos».
  if (deletedLegacyPaths().has(withTrailingSlash(legacyPath))) return null;

  // Contenido que la arquitectura nueva ya sirve por otra vía.
  if (REPLACED_BY_NEW_ARCHITECTURE.has(legacyPath)) return null;
  if (kind === "page" && REPLACED_BY_NEW_ARCHITECTURE.has(withTrailingSlash(path))) {
    return null;
  }

  const rawHtml = post.content?.rendered ?? "";
  const sanitized = sanitizeEditorialHtml(rawHtml);
  const { html: enlazado, links } = rewriteLegacyLinks(sanitized);
  const shortcodes = handleShortcodes(enlazado);

  // Las imágenes del cuerpo pasan a apuntar a public/images/, con dimensiones
  // y carga diferida. Fuera del WordPress del cliente.
  const imagenes = rewriteBodyImages(shortcodes.html);

  // La plantilla de página emite su propio <h1>; el cuerpo editorial no puede
  // aportar otro.
  // Anclar las secciones y quedarse con el índice: es lo que permite el
  // «saltar a la sección» en el buscador y el índice de contenidos en pantalla.
  // Reescriburas editoriales: encabezados en forma de pregunta. Se aplican
  // antes de anclar para que el `id` se derive del texto definitivo.
  const { html: conEditorial } = aplicarEditorial(
    demoteHeadings(imagenes.html),
    withTrailingSlash(path),
  );

  const { html: conAnclas, indice } = addHeadingIds(conEditorial);

  // Los pares que el cuerpo ya responde. De aquí sale el schema FAQPage.
  const faq = extraerFaq(conAnclas);

  const featured = post.featured_media ? media.get(post.featured_media) : undefined;

  // El extracto puede arrastrar los mismos shortcodes que el cuerpo.
  const excerpt = htmlToText(post.excerpt?.rendered ?? "")
    .replace(DIVI_SHORTCODE, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 400);

  const issues: ContentIssue[] = [...shortcodes.issues];
  if (featured?.needsAlt) issues.push("imagen-sin-alt");
  if (imagenes.sin_alt > 0) issues.push("imagen-de-cuerpo-sin-alt");
  if (imagenes.sin_resolver.length > 0) issues.push("imagen-sin-descargar");
  if (links.length === 0) issues.push("sin-enlaces-internos");
  if (conAnclas.replace(/<[^>]+>/g, "").trim().length === 0) issues.push("cuerpo-vacio");

  return {
    id: post.id,
    slug: post.slug,
    title: htmlToText(post.title?.rendered ?? post.slug),
    excerpt,
    html: conAnclas,
    indice,
    faq,
    group: kind === "post" ? group : undefined,
    // La audiencia es una decisión editorial, no se deduce aquí: viene del
    // archivo que produce audit/clasifica_audiencia.py.
    audience: kind === "post" ? audienceForSlug(post.slug) : undefined,
    date: post.date,
    modified: post.modified,
    legacyPath,
    path: withTrailingSlash(path),
    featured,
    internalLinks: links,
    issues,
  };
}

export function dedupeByPath(items: ContentItem[]): ContentItem[] {
  const byPath = new Map<string, ContentItem>();
  for (const item of items) {
    const existing = byPath.get(item.path);
    if (!existing) {
      byPath.set(item.path, item);
      continue;
    }
    const winner =
      new Date(item.modified) > new Date(existing.modified) ? item : existing;
    if (!winner.issues.includes("ruta-fusionada")) {
      winner.issues.push("ruta-fusionada");
    }
    byPath.set(item.path, winner);
  }
  return [...byPath.values()];
}

/** Marca de tiempo de la pieza más reciente, para los metadatos del sitio. */
export function latestModified(items: ContentItem[]): string {
  return items.reduce(
    (acc, i) => (i.modified > acc ? i.modified : acc),
    new Date(0).toISOString(),
  );
}

export const siteUrl = site.url;
