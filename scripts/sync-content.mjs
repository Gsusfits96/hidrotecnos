#!/usr/bin/env node
/** Actualiza el contenido local a partir de la API pública de WordPress. */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "content", "wp-export");
const HTML_OUT = join(OUT, "html");
const BASE = process.env.WORDPRESS_URL ?? "https://hidrotecnos.com";
const PER_PAGE = 100;

const FIELDS = {
  posts:
    "id,slug,date,date_gmt,modified,link,title,excerpt,content,author,featured_media,categories,tags,sticky",
  pages: "id,slug,date,modified,link,title,excerpt,content,parent,menu_order,featured_media",
  media:
    "id,slug,date,link,title,alt_text,caption,description,mime_type,media_details,source_url",
};

async function fetchAll(resource, fields) {
  const rows = [];
  let page = 1;
  let totalPages = 1;

  do {
    const url = `${BASE}/wp-json/wp/v2/${resource}?per_page=${PER_PAGE}&page=${page}&_fields=${fields}&orderby=date&order=asc`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });

    if (!res.ok) {
      throw new Error(
        `WordPress respondió ${res.status} en ${resource} (página ${page}).\n` +
          `URL: ${url}`,
      );
    }

    totalPages = Number(res.headers.get("x-wp-totalpages") ?? "1");
    const batch = await res.json();
    rows.push(...batch);
    console.log(`  ${resource}: página ${page}/${totalPages} (+${batch.length}, total ${rows.length})`);
    page += 1;
  } while (page <= totalPages);

  return rows;
}

function stripHtml(html) {
  return html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function main() {
  console.log(`Sincronizando contenido desde ${BASE}\n`);
  await mkdir(HTML_OUT, { recursive: true });

  const posts = await fetchAll("posts", FIELDS.posts);
  // Las plantillas antiguas de Divi contienen la configuración de sus formularios.
  // Para las páginas ya migradas solo necesitamos sus datos de navegación.
  const migradas = new Set([
    "oficina", "fuentes-de-agua", "sobre-hidrotecnos", "contacto", "home", "hogar", "respuesta",
  ]);
  const pages = (await fetchAll("pages", FIELDS.pages)).map((page) => {
    const html = page.content?.rendered ?? "";
    if (migradas.has(page.slug) && /\[\/?et_pb[\w-]*\b/i.test(html)) {
      return { ...page, content: { rendered: "" } };
    }
    if (/\[et_pb_contact_form\b/i.test(html)) {
      throw new Error(`Revisa la configuración del formulario antes de importar ${page.slug}.`);
    }
    return page;
  });
  const media = await fetchAll("media", FIELDS.media);

  await writeFile(join(OUT, "posts.json"), JSON.stringify(posts, null, 2), "utf-8");
  await writeFile(join(OUT, "pages.json"), JSON.stringify(pages, null, 2), "utf-8");
  await writeFile(join(OUT, "media.json"), JSON.stringify(media, null, 2), "utf-8");

  for (const [kind, items] of [
    ["post", posts],
    ["page", pages],
  ]) {
    for (const item of items) {
      const body = item.content?.rendered ?? "";
      await writeFile(
        join(HTML_OUT, `${kind}-${item.id}-${item.slug}.html`),
        body,
        "utf-8",
      );
    }
  }

  const withoutAlt = media.filter((m) => !(m.alt_text ?? "").trim()).length;

  console.log("\nResumen");
  console.log(`  artículos:            ${posts.length}`);
  console.log(`  páginas:              ${pages.length}`);
  console.log(`  archivos de medios:   ${media.length}`);
  console.log(`  medios sin alt:       ${withoutAlt} (${Math.round((100 * withoutAlt) / Math.max(media.length, 1))}%)`);
  console.log(`  palabras totales:     ${posts.reduce((n, p) => n + stripHtml(p.content?.rendered ?? "").split(/\s+/).length, 0)}`);
  console.log("\nRecordatorio: si cambió el número de artículos, vuelve a ejecutar");
  console.log("  python3 audit/mapa_migracion.py && python3 audit/informe_migracion.py");
  console.log("para que el mapa de migración y las redirecciones recojan lo nuevo.");
}

main().catch((error) => {
  console.error("\nError:", error.message);
  process.exitCode = 1;
});
