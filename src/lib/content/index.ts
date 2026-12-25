import { cache } from "react";

import type { GroupId } from "@/lib/site";
import type { ContentItem } from "@/lib/content/types";
import { localSource } from "@/lib/content/local";

export { localSource } from "@/lib/content/local";
export type { ContentItem } from "@/lib/content/types";

/** El único origen de contenido. */
export const contentSource = localSource;

export const getPosts = cache(async (): Promise<ContentItem[]> => {
  return contentSource.listPosts();
});

export const getPages = cache(async (): Promise<ContentItem[]> => {
  return contentSource.listPages();
});

export const getPostsByGroup = cache(
  async (group: GroupId): Promise<ContentItem[]> => {
    return contentSource.listByGroup(group);
  },
);

export const getByPath = cache(async (path: string): Promise<ContentItem | null> => {
  return contentSource.getByPath(path);
});

/**
 * Piezas relacionadas.
 *
 * Prioridad: primero las que este artículo ya enlaza en su cuerpo (relación
 * declarada por quien lo escribió), y si faltan, las del mismo grupo por
 * afinidad de fecha. Así se cierra la mayor carencia detectada en el sitio
 * actual: 43 de 78 artículos no recibían ni un solo enlace interno.
 */
export const getRelated = cache(
  async (item: ContentItem, limit = 4): Promise<ContentItem[]> => {
    const all = await getPosts();
    const byPath = new Map(all.map((p) => [p.path, p]));
    const out: ContentItem[] = [];
    const seen = new Set<string>([item.path]);

    for (const link of item.internalLinks) {
      const target = byPath.get(link);
      if (target && !seen.has(target.path)) {
        seen.add(target.path);
        out.push(target);
      }
      if (out.length >= limit) return out;
    }

    for (const candidate of all) {
      if (out.length >= limit) break;
      if (candidate.group !== item.group) continue;
      if (seen.has(candidate.path)) continue;
      seen.add(candidate.path);
      out.push(candidate);
    }

    return out;
  },
);

/**
 * Piezas de una rama del blog.
 *
 * Devuelve dos listas separadas a propósito: primero lo exclusivo de ese perfil
 * y después lo transversal. Mezclarlas ocultaría justo lo que hace útil la
 * división: qué es específico de cada caso.
 */
export const getByAudience = cache(
  async (audiencia: "hogar" | "oficina"): Promise<{ propias: ContentItem[]; comunes: ContentItem[] }> => {
    const all = await getPosts();
    return {
      propias: all.filter((p) => p.audience === audiencia),
      comunes: all.filter((p) => p.audience === "ambos"),
    };
  },
);

/** Inventario completo para el mapa del sitio y las rutas estáticas. */
export const getAllPaths = cache(async (): Promise<string[]> => {
  const [posts, pages] = await Promise.all([getPosts(), getPages()]);
  return [...posts, ...pages].map((i) => i.path);
});

/** Fecha de última modificación de todo el contenido. */
export const getLatestModified = cache(async (): Promise<string> => {
  const [posts, pages] = await Promise.all([getPosts(), getPages()]);
  return [...posts, ...pages].reduce(
    (acc, i) => (i.modified > acc ? i.modified : acc),
    new Date(0).toISOString(),
  );
});
