import { readFileSync } from "node:fs";
import { join } from "node:path";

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

const EXPORT_DIR = join(process.cwd(), "content", "wp-export");

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(join(EXPORT_DIR, file), "utf-8")) as T;
}

function hubForGroup(group: GroupId): string {
  return groupById.get(group)?.href ?? groups[groups.length - 1].href;
}

let postsCache: ContentItem[] | null = null;
let pagesCache: ContentItem[] | null = null;

function loadPosts(): ContentItem[] {
  if (postsCache) return postsCache;
  const raw = readJson<WpPost[]>("posts.json");
  const media = buildMediaIndex(readJson<WpMedia[]>("media.json"));
  const items = raw
    .map((p) => normalizeItem(p, media, hubForGroup, "post"))
    .filter((x): x is ContentItem => x !== null);
  postsCache = dedupeByPath(items).sort((a, b) => (a.date < b.date ? 1 : -1));
  return postsCache;
}

function loadPages(): ContentItem[] {
  if (pagesCache) return pagesCache;
  const raw = readJson<WpPost[]>("pages.json");
  const media = buildMediaIndex(readJson<WpMedia[]>("media.json"));
  const items = raw
    .map((p) => normalizeItem(p, media, hubForGroup, "page"))
    .filter((x): x is ContentItem => x !== null);
  pagesCache = dedupeByPath(items);
  return pagesCache;
}

export const localSource: ContentSource = {
  name: "local",

  async listPosts() {
    return loadPosts();
  },

  async listPages() {
    return loadPages();
  },

  async getByPath(path: string) {
    const all = [...loadPosts(), ...loadPages()];
    return all.find((i) => i.path === path) ?? null;
  },

  async listByGroup(group: GroupId) {
    return loadPosts().filter((p) => p.group === group);
  },
};
