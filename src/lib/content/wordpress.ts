import { groupById, groups } from "@/lib/site";
import type { GroupId } from "@/lib/site";
import type { ContentItem, ContentSource } from "@/lib/content/types";
import {
  buildMediaIndex,
  dedupeByPath,
  normalizeItem,
  type WpMedia,
  type WpPost,
} from "@/lib/content/wp-shape";

const WP_BASE = process.env.WORDPRESS_URL ?? "https://hidrotecnos.com";
const REVALIDATE_SECONDS = Number(process.env.CONTENT_REVALIDATE ?? "300");
const PER_PAGE = 100;

const POST_FIELDS = [
  "id",
  "slug",
  "date",
  "modified",
  "link",
  "title",
  "excerpt",
  "content",
  "featured_media",
  "categories",
  "tags",
].join(",");

const PAGE_FIELDS = [
  "id",
  "slug",
  "date",
  "modified",
  "link",
  "title",
  "excerpt",
  "content",
  "featured_media",
].join(",");

const MEDIA_FIELDS = [
  "id",
  "slug",
  "link",
  "title",
  "alt_text",
  "caption",
  "description",
  "mime_type",
  "source_url",
  "media_details",
].join(",");

function hubForGroup(group: GroupId): string {
  return groupById.get(group)?.href ?? groups[groups.length - 1].href;
}

async function fetchJson<T>(path: string, fields: string, page = 1): Promise<T[]> {
  const url = `${WP_BASE}/wp-json/wp/v2/${path}?per_page=${PER_PAGE}&page=${page}&_fields=${fields}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: REVALIDATE_SECONDS, tags: ["wordpress", path] },
  });
  if (!res.ok) {
    throw new Error(
      `WordPress respondió ${res.status} en ${path} (página ${page}). ` +
        `Comprueba WORDPRESS_URL o cambia CONTENT_SOURCE=local.`,
    );
  }
  const totalPages = Number(res.headers.get("x-wp-totalpages") ?? "1");
  const rows = (await res.json()) as T[];
  if (page < totalPages) {
    return [...rows, ...(await fetchJson<T>(path, fields, page + 1))];
  }
  return rows;
}

export const wordpressSource: ContentSource = {
  name: "wordpress",

  async listPosts() {
    const [raw, mediaRows] = await Promise.all([
      fetchJson<WpPost>("posts", POST_FIELDS),
      fetchJson<WpMedia>("media", MEDIA_FIELDS),
    ]);
    const media = buildMediaIndex(mediaRows);
    const items = raw
      .map((p) => normalizeItem(p, media, hubForGroup, "post"))
      .filter((x): x is ContentItem => x !== null);
    return dedupeByPath(items).sort((a, b) => (a.date < b.date ? 1 : -1));
  },

  async listPages() {
    const [raw, mediaRows] = await Promise.all([
      fetchJson<WpPost>("pages", PAGE_FIELDS),
      fetchJson<WpMedia>("media", MEDIA_FIELDS),
    ]);
    const media = buildMediaIndex(mediaRows);
    const items = raw
      .map((p) => normalizeItem(p, media, hubForGroup, "page"))
      .filter((x): x is ContentItem => x !== null);
    return dedupeByPath(items);
  },

  async getByPath(path: string) {
    const all = [...(await this.listPosts()), ...(await this.listPages())];
    return all.find((i) => i.path === path) ?? null;
  },

  async listByGroup(group: GroupId) {
    return (await this.listPosts()).filter((p) => p.group === group);
  },
};
