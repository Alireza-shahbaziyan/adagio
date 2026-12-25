import type { MetadataRoute } from "next";

import { isLocale, LOCALES, type Locale } from "@/lib/i18n/config";
import { toGregorianIso } from "./dates";
import {
  ABOUT_PATH,
  blogPostPath,
  BLOG_PATH,
  buildLanguageAlternates,
  CATEGORIES_PATH,
  categoryPath,
  CONTACT_PATH,
  localizedUrl,
  normalizeCanonicalPath,
  ORDER_GUIDE_PATH,
  productPath,
  PRODUCTS_PATH,
  TERMS_PATH,
} from "./site";

export interface SitemapItem {
  slug: string;
  updated_at?: string | null;
  language?: string;
}

export type SitemapEntity = "products" | "categories" | "posts";

type FetchOptions = RequestInit & {
  next?: {
    revalidate?: number;
    tags?: string[];
  };
};

export type SitemapFetch = (
  url: string,
  options: FetchOptions,
) => Promise<Response>;

const API_URL = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;
const SITEMAP_REVALIDATE_SECONDS = 300;

const ENTITY_TAGS: Record<SitemapEntity, string[]> = {
  products: ["products"],
  categories: ["categories"],
  posts: ["posts"],
};

const STATIC_PAGES: Array<{ path: string; locales: readonly Locale[] }> = [
  { path: "/", locales: LOCALES },
  { path: PRODUCTS_PATH, locales: LOCALES },
  { path: CATEGORIES_PATH, locales: LOCALES },
  { path: BLOG_PATH, locales: LOCALES },
  { path: ABOUT_PATH, locales: ["fa"] },
  { path: CONTACT_PATH, locales: LOCALES },
  { path: ORDER_GUIDE_PATH, locales: LOCALES },
  { path: TERMS_PATH, locales: LOCALES },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseSitemapItem(value: unknown): SitemapItem | null {
  if (!isRecord(value)) return null;
  const slug = typeof value.slug === "string" ? value.slug.trim() : "";
  if (!slug) return null;

  const updatedAt = typeof value.updated_at === "string" ? value.updated_at : null;
  const language = typeof value.language === "string" ? value.language : undefined;
  return { slug, updated_at: updatedAt, language };
}

function parsePayload(value: unknown): { items: SitemapItem[]; next: string | null } {
  const rawItems = Array.isArray(value)
    ? value
    : isRecord(value) && Array.isArray(value.results)
      ? value.results
      : [];

  const items = rawItems
    .map(parseSitemapItem)
    .filter((item): item is SitemapItem => item !== null);
  const next =
    isRecord(value) && typeof value.next === "string" ? value.next : null;

  return { items, next };
}

function endpointUrl(entity: SitemapEntity, apiUrl: string, locale?: Locale): string {
  const base = `${apiUrl}/api/seo/sitemap/${entity}/`;
  return locale ? `${base}?lang=${locale}` : base;
}

async function fetchAllSitemapItems(
  entity: SitemapEntity,
  fetchImpl: SitemapFetch,
  apiUrl: string,
  locale?: Locale,
): Promise<SitemapItem[]> {
  const firstUrl = endpointUrl(entity, apiUrl, locale);
  const items: SitemapItem[] = [];
  let nextUrl: string | null = firstUrl;
  let pageCount = 0;

  while (nextUrl && pageCount < 100) {
    pageCount += 1;

    const response = await fetchImpl(nextUrl, {
      next: {
        revalidate: SITEMAP_REVALIDATE_SECONDS,
        tags: ["sitemap", ...ENTITY_TAGS[entity]],
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch sitemap ${entity}: ${response.status}`);
    }

    const parsed = parsePayload(await response.json());
    items.push(...parsed.items);
    nextUrl = parsed.next ? new URL(parsed.next, firstUrl).toString() : null;
  }

  return items;
}

function latestDate(values: Array<string | null | undefined>): string | null {
  let latest: { iso: string; time: number } | null = null;

  for (const value of values) {
    const iso = toGregorianIso(value);
    if (!iso) continue;
    const time = new Date(iso).getTime();
    if (!Number.isFinite(time)) continue;
    if (!latest || time > latest.time) latest = { iso, time };
  }

  return latest?.iso ?? null;
}

interface SitemapData {
  products: SitemapItem[];
  categories: SitemapItem[];
  posts: SitemapItem[];
}

async function loadSitemapData(fetchImpl: SitemapFetch, apiUrl: string): Promise<SitemapData> {
  const [products, categories, ...postResults] = await Promise.allSettled([
    fetchAllSitemapItems("products", fetchImpl, apiUrl),
    fetchAllSitemapItems("categories", fetchImpl, apiUrl),
    ...LOCALES.map((locale) => fetchAllSitemapItems("posts", fetchImpl, apiUrl, locale)),
  ]);

  const postMap = new Map<string, SitemapItem>();
  for (const result of postResults) {
    if (result.status !== "fulfilled") {
      console.warn("[sitemap] posts unavailable for a locale; serving remaining entries.");
      continue;
    }
    for (const post of result.value) {
      const language = isLocale(post.language) ? post.language : "fa";
      postMap.set(`${language}:${post.slug}`, { ...post, language });
    }
  }

  if (products.status === "rejected") {
    console.warn("[sitemap] products unavailable; serving remaining sitemap entries.");
  }
  if (categories.status === "rejected") {
    console.warn("[sitemap] categories unavailable; serving remaining sitemap entries.");
  }

  return {
    products: products.status === "fulfilled" ? products.value : [],
    categories: categories.status === "fulfilled" ? categories.value : [],
    posts: [...postMap.values()],
  };
}

function addLocalizedEntries(
  entries: Map<string, MetadataRoute.Sitemap[number]>,
  path: string,
  lastModified: string | null | undefined,
  locales: readonly Locale[] = LOCALES,
): void {
  const iso = toGregorianIso(lastModified);
  const languages = buildLanguageAlternates(path, locales);

  for (const locale of locales) {
    const url = localizedUrl(locale, path);
    const existing = entries.get(url);
    const existingTime = existing?.lastModified
      ? new Date(String(existing.lastModified)).getTime()
      : 0;
    const nextTime = iso ? new Date(iso).getTime() : 0;
    if (existing && existingTime >= nextTime) continue;

    entries.set(url, {
      url,
      ...(iso ? { lastModified: iso } : {}),
      alternates: { languages },
    });
  }
}

export async function buildSitemap(
  fetchImpl: SitemapFetch = fetch,
  options: { apiUrl?: string } = {},
): Promise<MetadataRoute.Sitemap> {
  const apiUrl = options.apiUrl ?? API_URL;
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_BACKEND_BASE_URL is required to build the sitemap");
  }

  const data = await loadSitemapData(fetchImpl, apiUrl);
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();

  const latestProduct = latestDate(data.products.map((item) => item.updated_at));
  const latestCategory = latestDate(data.categories.map((item) => item.updated_at));
  const latestPost = latestDate(data.posts.map((item) => item.updated_at));
  const latestAny = latestDate([latestProduct, latestCategory, latestPost]);

  const staticLastModified: Record<string, string | null> = {
    "/": latestAny,
    [PRODUCTS_PATH]: latestProduct,
    [CATEGORIES_PATH]: latestCategory,
    [BLOG_PATH]: latestPost,
  };

  for (const page of STATIC_PAGES) {
    addLocalizedEntries(entries, page.path, staticLastModified[page.path] ?? null, page.locales);
  }

  for (const item of data.products) {
    addLocalizedEntries(entries, productPath(item.slug), item.updated_at);
  }

  for (const item of data.categories) {
    addLocalizedEntries(entries, categoryPath(item.slug), item.updated_at);
  }

  for (const item of data.posts) {
    const locale = isLocale(item.language) ? item.language : "fa";
    const path = normalizeCanonicalPath(blogPostPath(item.slug), blogPostPath(item.slug));
    addLocalizedEntries(entries, path, item.updated_at, [locale]);
  }

  return [...entries.values()];
}
