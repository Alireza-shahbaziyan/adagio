import type { MetadataRoute } from "next";

import { toGregorianIso } from "./dates";
import {
  ABOUT_PATH,
  blogPostPath,
  BLOG_PATH,
  canonicalUrl,
  CATEGORIES_PATH,
  categoryPath,
  COLLECTIONS_PATH,
  collectionPath,
  CONTACT_PATH,
  ORDER_GUIDE_PATH,
  productPath,
  STORE_PATH,
  TERMS_PATH,
} from "./site";

export interface SitemapItem {
  slug: string;
  updated_at?: string | null;
}

export type SitemapEntity =
  | "products"
  | "collections"
  | "categories"
  | "posts";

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
  collections: ["collections"],
  categories: ["categories"],
  posts: ["posts"],
};

const STATIC_PAGES: Array<{
  path: string;
  name: string;
}> = [
  { path: "/", name: "خانه" },
  { path: STORE_PATH, name: "فروشگاه" },
  { path: COLLECTIONS_PATH, name: "کالکشن‌ها" },
  { path: CATEGORIES_PATH, name: "دسته‌بندی‌ها" },
  { path: BLOG_PATH, name: "مجله" },
  { path: ABOUT_PATH, name: "درباره آداجیو" },
  { path: CONTACT_PATH, name: "تماس با ما" },
  { path: ORDER_GUIDE_PATH, name: "راهنمای خرید" },
  { path: TERMS_PATH, name: "قوانین و مقررات" },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseSitemapItem(value: unknown): SitemapItem | null {
  if (!isRecord(value)) return null;

  const slug =
    typeof value.slug === "string" ? value.slug.trim() : "";
  if (!slug) return null;

  const updatedAt =
    typeof value.updated_at === "string"
      ? value.updated_at
      : null;

  return {
    slug,
    updated_at: updatedAt,
  };
}

function parsePayload(value: unknown): {
  items: SitemapItem[];
  next: string | null;
} {
  const collection = Array.isArray(value)
    ? value
    : isRecord(value) && Array.isArray(value.results)
      ? value.results
      : [];

  const items = collection
    .map(parseSitemapItem)
    .filter((item): item is SitemapItem => item !== null);

  const next =
    isRecord(value) && typeof value.next === "string"
      ? value.next
      : null;

  return { items, next };
}

function endpointUrl(
  entity: SitemapEntity,
  apiUrl: string,
): string {
  return `${apiUrl}/api/seo/sitemap/${entity}/`;
}

async function fetchAllSitemapItems(
  entity: SitemapEntity,
  fetchImpl: SitemapFetch,
  apiUrl: string,
): Promise<SitemapItem[]> {
  const firstUrl = endpointUrl(entity, apiUrl);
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
      throw new Error(
        `Failed to fetch sitemap ${entity}: ${response.status}`,
      );
    }

    const payload: unknown = await response.json();
    const parsed = parsePayload(payload);
    items.push(...parsed.items);

    nextUrl = parsed.next
      ? new URL(parsed.next, firstUrl).toString()
      : null;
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

    if (!latest || time > latest.time) {
      latest = { iso, time };
    }
  }

  return latest?.iso ?? null;
}

interface FallingSitemapData {
  products: SitemapItem[];
  collections: SitemapItem[];
  categories: SitemapItem[];
  posts: SitemapItem[];
}

async function loadSitemapData(
  fetchImpl: SitemapFetch,
  apiUrl: string,
): Promise<FallingSitemapData> {
  const entities: SitemapEntity[] = [
    "products",
    "collections",
    "categories",
    "posts",
  ];

  const results = await Promise.allSettled(
    entities.map((entity) =>
      fetchAllSitemapItems(entity, fetchImpl, apiUrl),
    ),
  );

  const data: FallingSitemapData = {
    products: [],
    collections: [],
    categories: [],
    posts: [],
  };

  results.forEach((result, index) => {
    const entity = entities[index];

    if (result.status === "fulfilled") {
      data[entity] = result.value;
      return;
    }

    console.warn(
      `[sitemap] ${entity} unavailable; serving the remaining sitemap entries.`,
      result.reason,
    );
  });

  return data;
}

function addEntry(
  entries: Map<string, MetadataRoute.Sitemap[number]>,
  url: string,
  lastModified?: string | null,
): void {
  if (entries.has(url)) {
    const existing = entries.get(url);
    const existingTime = existing?.lastModified
      ? new Date(String(existing.lastModified)).getTime()
      : 0;
    const nextTime = lastModified
      ? new Date(lastModified).getTime()
      : 0;

    if (nextTime > existingTime) {
      const iso = toGregorianIso(lastModified);
      entries.set(url, {
        ...existing,
        url,
        ...(iso ? { lastModified: iso } : {}),
      });
    }
    return;
  }

  const iso = toGregorianIso(lastModified);
  entries.set(url, {
    url,
    ...(iso ? { lastModified: iso } : {}),
  });
}

function entityPath(
  entity: SitemapEntity,
  slug: string,
): string {
  switch (entity) {
    case "products":
      return productPath(slug);
    case "collections":
      return collectionPath(slug);
    case "categories":
      return categoryPath(slug);
    case "posts":
      return blogPostPath(slug);
  }
}

export async function buildSitemap(
  fetchImpl: SitemapFetch = fetch,
  options: { apiUrl?: string } = {},
): Promise<MetadataRoute.Sitemap> {
  const apiUrl = options.apiUrl ?? API_URL;

  if (!apiUrl) {
    throw new Error(
      "NEXT_PUBLIC_BACKEND_BASE_URL is required to build the sitemap",
    );
  }

  const data = await loadSitemapData(fetchImpl, apiUrl);
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();

  const latestProduct = latestDate(
    data.products.map((item) => item.updated_at),
  );
  const latestCollection = latestDate(
    data.collections.map((item) => item.updated_at),
  );
  const latestCategory = latestDate(
    data.categories.map((item) => item.updated_at),
  );
  const latestPost = latestDate(
    data.posts.map((item) => item.updated_at),
  );
  const latestAny = latestDate([
    latestProduct,
    latestCollection,
    latestCategory,
    latestPost,
  ]);

  const staticLastModified: Record<string, string | null> = {
    "/": latestAny,
    [STORE_PATH]: latestProduct,
    [COLLECTIONS_PATH]: latestCollection,
    [CATEGORIES_PATH]: latestCategory,
    [BLOG_PATH]: latestPost,
  };

  for (const page of STATIC_PAGES) {
    addEntry(
      entries,
      canonicalUrl(page.path),
      staticLastModified[page.path] ?? null,
    );
  }

  for (const entity of [
    "products",
    "collections",
    "categories",
    "posts",
  ] as const) {
    for (const item of data[entity]) {
      addEntry(
        entries,
        canonicalUrl(entityPath(entity, item.slug)),
        item.updated_at,
      );
    }
  }

  return [...entries.values()];
}
