import { readFileSync } from "node:fs";
import { join } from "node:path";

import { site } from "@/lib/site";

/**
 * Puente entre el sitio viejo y la arquitectura nueva.
 *
 * Lee content/migration-map.json, generado por audit/mapa_migracion.py a partir
 * del inventario real de las 86 URLs del WordPress actual. De aquí salen tres
 * cosas que ningún componente debe calcular por su cuenta:
 *
 *   1. A qué grupo temático pertenece cada artículo heredado.
 *   2. A qué ruta nueva corresponde cada ruta vieja.
 *   3. Cómo reescribir los enlaces heredados que van dentro del HTML editorial.
 *
 * El punto 3 importa más de lo que parece. Los 78 artículos contienen 212
 * enlaces internos escritos a mano apuntando a /uncategorized/…, y 43 de ellos
 * no reciben ni un solo enlace. Si dejáramos esas URLs como están, cada clic
 * interno daría un salto 301 y el nuevo grafo de enlazado nacería roto.
 */

type MigrationEntry = {
  id: number;
  old_url: string;
  old_path: string;
  title: string;
  date: string;
  group: string;
  new_path: string | null;
  decision: string;
};

type MigrationFile = {
  generado_desde: string;
  grupos: Record<string, { hub: string; label: string }>;
  posts: MigrationEntry[];
  pages: MigrationEntry[];
};

let cached: MigrationFile | null = null;

function load(): MigrationFile {
  if (cached) return cached;
  const file = join(process.cwd(), "content", "migration-map.json");
  cached = JSON.parse(readFileSync(file, "utf-8")) as MigrationFile;
  return cached;
}

/** Ruta antigua (/uncategorized/x/) → ruta nueva (/equipos/x/). */
export function legacyToNew(): Map<string, string> {
  const m = load();
  const out = new Map<string, string>();
  for (const p of [...m.posts, ...m.pages]) {
    if (p.new_path && p.old_path !== "/" && p.new_path !== "/") {
      out.set(p.old_path, p.new_path);
    }
  }
  return out;
}

/** Slug antiguo → grupo temático. */
export function slugToGroup(): Map<string, string> {
  const m = load();
  const out = new Map<string, string>();
  for (const p of m.posts) {
    if (p.new_path) out.set(p.old_path, p.group);
  }
  return out;
}

/**
 * Rutas heredadas que el mapa marca para NO publicar.
 *
 * Hacen falta explícitamente: sin esta lista, un contenido sin destino en el
 * mapa cae en el camino por defecto de `resolvePath` y acaba publicado bajo
 * «recursos». Así se colaba «hello-world», el post de ejemplo de WordPress, que
 * no tiene nada que hacer en el sitio.
 */
export function deletedLegacyPaths(): Set<string> {
  const m = load();
  return new Set(
    m.posts.filter((p) => !p.new_path).map((p) => withTrailing(p.old_path)),
  );
}

/** Normaliza una ruta para poder compararla. */
function withTrailing(path: string): string {
  if (path === "/") return path;
  return path.endsWith("/") ? path : `${path}/`;
}

const LEGACY_HOST = "hidrotecnos.com";

/**
 * Reescribe dentro del HTML editorial las URLs del sitio viejo hacia las rutas
 * nuevas. Se aplica tanto a enlaces absolutos como al protocolo relativo.
 */
export function rewriteLegacyLinks(html: string): { html: string; links: string[] } {
  const map = legacyToNew();
  const found: string[] = [];

  const result = html.replace(
    /href=(["'])(?:https?:\/\/hidrotecnos\.com)?(\/[^"'#?]*)(["'])/gi,
    (whole, quoteOpen: string, path: string, quoteClose: string) => {
      const normalized = path.endsWith("/") ? path : `${path}/`;
      const target = map.get(normalized) ?? map.get(path);
      if (!target) {
        if (path.includes("/uncategorized/")) {
          // Ruta heredada que no está en el mapa: se deja pero se reporta.
          found.push(path);
        }
        return whole;
      }
      found.push(target);
      return `href=${quoteOpen}${target}${quoteClose}`;
    },
  );

  return { html: result, links: [...new Set(found)] };
}

/**
 * Elimina los módulos de formulario que trae el HTML heredado de Divi.
 *
 * El contenido migrado de WordPress incluye formularios de contacto con
 * `action="https://hidrotecnos.com/wp-json/..."`. Son llamadas reales al
 * WordPress del cliente: si un visitante los envía, el navegador manda los
 * datos a la API del sitio viejo. El sitio nuevo tiene su propio formulario,
 * renderizado por React y con una acción del servidor, así que estos módulos
 * no solo sobran: son el único camino que quedaba hacia WordPress.
 *
 * Se quita el contenedor completo, no solo el `<form>`, porque el envoltorio
 * de Divi arrastra el `data-redirect_url`, el nonce y los campos. El recorrido
 * cuenta `<div>` anidados para encontrar el cierre correcto; el HTML de origen
 * es estático y esa estructura es estable.
 */
function stripLegacyContactModules(html: string): string {
  let out = html;

  const inicio = /<div\b[^>]*\bid=(["'])et_pb_contact_form_[^"']*\1[^>]*>/i;
  for (;;) {
    const m = inicio.exec(out);
    if (!m) break;

    let nivel = 1;
    const etiquetas = /<\/?div\b[^>]*>/gi;
    etiquetas.lastIndex = m.index + m[0].length;

    let t: RegExpExecArray | null = null;
    while (nivel > 0) {
      t = etiquetas.exec(out);
      if (!t) break;
      if (t[0].startsWith("</")) nivel -= 1;
      else nivel += 1;
    }

    const fin = t ? t.index + t[0].length : out.length;
    out = out.slice(0, m.index) + out.slice(fin);
  }

  // Cualquier otro formulario que venga en el cuerpo editorial se elimina
  // también: el sitio no necesita formularios dentro del HTML migrado y no
  // hay forma de garantizar a dónde apuntan.
  return out.replace(/<form\b[^>]*>[\s\S]*?<\/form>/gi, "");
}

/**
 * Saneado conservador del HTML que llega del editor.
 *
 * El contenido lo produce el propio cliente, así que el riesgo no es de
 * terceros maliciosos sino de un plugin comprometido o de una inyección
 * accidental. Se eliminan los vectores de ejecución y los formularios
 * heredados, y se preserva todo lo demás, incluidas las incrustaciones
 * legítimas.
 */
/**
 * Número que publicaba el sitio anterior.
 *
 * Quedó escrito a mano dentro del HTML de WordPress, en el pie de página de
 * varias entradas, con el enlace `wa.me` y el texto visible. El número vigente
 * vive en `site.ts`; aquí solo se guarda el viejo para poder reconocerlo y
 * sustituirlo. Si el cliente vuelve a cambiarlo, basta con actualizar `site.ts`
 * y este valor deja de coincidir sin romper nada.
 */
const TELEFONO_HEREDADO = {
  /** Como aparece en los enlaces `wa.me` y `tel:`. */
  internacional: "50769484747",
  /** Como aparece escrito en el texto. */
  visible: "+507 6948-4747",
};

/**
 * Sustituye el teléfono heredado por el vigente dentro del HTML editorial.
 *
 * Sin esto, dos páginas migradas (`/equipos/fuentes-touchless/` y
 * `/soluciones/hogar/`) seguían mostrando el número anterior en su pie, porque
 * el HTML del cliente lo llevaba incrustado y no pasa por los componentes de
 * React que leen `site.ts`.
 */
function rewriteLegacyPhone(html: string): string {
  if (
    TELEFONO_HEREDADO.internacional === site.whatsapp &&
    TELEFONO_HEREDADO.visible === site.contact.phoneDisplay
  ) {
    return html;
  }

  return html
    .split(`wa.me/${TELEFONO_HEREDADO.internacional}`).join(`wa.me/${site.whatsapp}`)
    .split(`tel:${TELEFONO_HEREDADO.internacional}`).join(`tel:${site.contact.phone}`)
    .split(`tel:+${TELEFONO_HEREDADO.internacional}`).join(`tel:${site.contact.phone}`)
    .split(TELEFONO_HEREDADO.internacional).join(site.whatsapp)
    .split(TELEFONO_HEREDADO.visible).join(site.contact.phoneDisplay);
}

export function sanitizeEditorialHtml(html: string): string {
  return (
    rewriteLegacyPhone(stripLegacyContactModules(html))
      // Scripts completos.
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
      // Scripts sin cierre.
      .replace(/<script\b[^>]*\/?>/gi, "")
      // Manejadores de eventos en línea: onclick=, onerror=, onload=…
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      // javascript: en cualquier atributo de enlace.
      .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')
      // <base> podría redirigir todas las rutas relativas.
      .replace(/<base\b[^>]*>/gi, "")
  );
}

/**
 * Convierte HTML en texto plano legible, para extractos y metadatos.
 */
export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

/** Recorta un texto a una longitud máxima, sin cortar palabras. */
export function truncate(text: string, max = 158): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : max).trimEnd()}…`;
}

/**
 * Baja un nivel los encabezados de primer nivel del cuerpo editorial.
 *
 * Cada plantilla de página ya emite su propio <h1> con el título del contenido.
 * El HTML que viene de WordPress trae sus propios <h1> (la portada actual tiene
 * veinte) y al insertarlo tal cual la página acababa con varios, lo que rompe la
 * jerarquía para buscadores y para lectores de pantalla.
 *
 * Se degradan solo los h1, no todos los niveles: así el h1 de la plantilla queda
 * como único primer nivel y los h2 del cuerpo conservan su relación con él.
 */
export function demoteHeadings(html: string): string {
  return html
    .replace(/<h1(\s[^>]*)?>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>");
}

/**
 * Ancla cada sección del cuerpo y devuelve su índice.
 *
 * Por qué importa para un blog: un artículo heredado tiene entre 8 y 14
 * secciones y 1.300 palabras de media. Sin `id` en los encabezados no hay
 * enlaces de salto, ni índice, ni forma de que un buscador enlace a una
 * sección concreta. Google lo llama «jump to section» y es una de las mejoras
 * de presentación que concede a las guías largas; conseguirlo no requiere nada
 * más que anclar los encabezados.
 *
 * El `id` se deriva del texto, no de un contador. Un contador daría
 * `/seccion-1`, que no dice nada ni a quien comparte el enlace ni al buscador.
 * Si el texto se repite, se numera el segundo para que los `id` sigan siendo
 * únicos, que es lo único que el HTML exige.
 *
 * Las tildes y la eñe se transliteran en lugar de eliminarse: «¿Qué es la
 * ósmosis?» da `que-es-la-osmosis` y no `qu-es-la-smosis`.
 */
export type EntradaIndice = {
  /** `id` del encabezado en el HTML. */
  id: string;
  /** Texto del encabezado, sin marcado. */
  texto: string;
};

/** Convierte un encabezado en un fragmento de URL legible. */
function aSlug(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export function addHeadingIds(html: string): { html: string; indice: EntradaIndice[] } {
  const indice: EntradaIndice[] = [];
  const usados = new Set<string>();

  const resultado = html.replace(
    /<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi,
    (entero, atributos: string | undefined, interior: string) => {
      // Si el encabezado ya trae id, se respeta y se usa tal cual.
      const yaTiene = /\bid\s*=/.test(atributos ?? "");
      const texto = htmlToText(interior).replace(/\s+/g, " ").trim();
      if (!texto) return entero;

      let id = yaTiene
        ? (/(?:^|\s)id\s*=\s*["']([^"']+)["']/i.exec(atributos ?? "")?.[1] ?? aSlug(texto))
        : aSlug(texto);
      if (!id) return entero;

      let unico = id;
      let n = 2;
      while (usados.has(unico)) {
        unico = `${id}-${n}`;
        n += 1;
      }
      usados.add(unico);

      indice.push({ id: unico, texto });
      if (yaTiene) return entero;
      return `<h2${atributos ?? ""} id="${unico}">${interior}</h2>`;
    },
  );

  return { html: resultado, indice };
}

/**
 * Extrae los pares pregunta-respuesta que ya existen en el cuerpo.
 *
 * La regla es estricta a propósito: solo cuenta un `<h2>` que **formule** una
 * pregunta, y la respuesta es el texto de los párrafos que vienen justo debajo
 * hasta el siguiente encabezado. Nada se redacta aquí.
 *
 * Por qué importa: el schema `FAQPage` se puede construir sin inventar nada si
 * el artículo ya tiene encabezados en forma de pregunta. Antes de la capa
 * editorial solo 7 de 77 artículos los tenían; con ella, cada reescritura
 * convierte un encabezado en un par citable.
 *
 * ## Aviso sobre los resultados enriquecidos
 *
 * Google limitó los fragmentos de FAQ en agosto de 2023 a sitios de gobierno y
 * salud. Este schema **no** va a producir un desplegable en los resultados de
 * búsqueda. Se emite por otra razón: es la forma estándar de declarar que la
 * página responde a esas preguntas, y es lo que leen los motores de respuesta
 * generativa y los asistentes que citan fuentes. Publicarlo es correcto aunque
 * no dé un rich snippet; lo que sería incorrecto es marcarlo sin tener las
 * preguntas en el texto visible.
 */
export type ParFaq = { pregunta: string; respuesta: string };

/** Longitud máxima de una respuesta extraída, en caracteres. */
const MAX_RESPUESTA = 600;

/** Mínimo de pares para que valga la pena emitir el schema. */
export const MINIMO_FAQ = 2;

/**
 * Sustituye los guiones tipográficos del texto extraído.
 *
 * El proyecto prohíbe el guion largo y el medio en lo publicado. El cuerpo
 * heredado los trae codificados como entidad (`&#8211;`), así que el auditor no
 * los ve en el HTML en crudo; pero al extraer la respuesta a texto plano la
 * entidad se decodifica y el carácter aparece en la JSON-LD, que sí es texto
 * publicado. Se sustituye por coma, que es lo que pide la frase en el caso real
 * que lo destapó: «lectura final del medidor, lectura inicial del medidor».
 *
 * Se aplica solo al texto del schema. El cuerpo original no se toca.
 */
function sinGuionesTipograficos(texto: string): string {
  return texto.replace(/\s*[\u2013\u2014]\s*/g, ", ");
}

export function extraerFaq(html: string): ParFaq[] {
  const pares: ParFaq[] = [];

  // Se parte el cuerpo por encabezados de nivel 2. El primer trozo es la
  // entradilla, que no lleva pregunta.
  const partes = html.split(/<h2\b[^>]*>/i);

  for (const parte of partes.slice(1)) {
    const finTitulo = parte.indexOf("</h2>");
    if (finTitulo === -1) continue;

    const titulo = sinGuionesTipograficos(
      htmlToText(parte.slice(0, finTitulo)).replace(/\s+/g, " ").trim(),
    );
    const esPregunta = /\?\s*$/.test(titulo) || /^¿/.test(titulo);
    if (!esPregunta) continue;

    const cuerpo = parte.slice(finTitulo + 5);
    // Los párrafos hasta el siguiente encabezado, que ya no está en esta parte.
    const parrafos = [...cuerpo.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((m) => htmlToText(m[1]).replace(/\s+/g, " ").trim())
      .map((p) => sinGuionesTipograficos(p))
      .filter((p) => p.length > 0);

    const respuesta = parrafos.join(" ").slice(0, MAX_RESPUESTA).trim();
    if (!respuesta) continue;

    pares.push({ pregunta: titulo, respuesta });
  }

  return pares;
}
