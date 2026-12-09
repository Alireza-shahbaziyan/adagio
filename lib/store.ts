import { ProductsResponse } from "@/types/products";
import { CollectionResponse } from "@/types/collections";
import { Collection, Product } from "@/types/singleProduct";
import { Callection } from "@/types/singleCollection";
import { backend } from "@/utils/getURL";

export const PRODUCTS_PAGE_SIZE = 20;

export const ORDERING_OPTIONS = [
  { value: "-published_at", label: "جدیدترین" },
  { value: "published_at", label: "قدیمی‌ترین" },
] as const;

export type OrderingValue = (typeof ORDERING_OPTIONS)[number]["value"];
export const DEFAULT_ORDERING: OrderingValue = "-published_at";

export function isOrderingValue(value: string | undefined): value is OrderingValue {
  return ORDERING_OPTIONS.some((option) => option.value === value);
}

export type FeaturedFilter = "true" | "false" | undefined;

export function parseFeaturedParam(value: string | undefined): FeaturedFilter {
  return value === "true" || value === "false" ? value : undefined;
}

export function parsePageParam(value: string | undefined): number {
  const page = Number(value);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

export async function getStoreProducts({
  collectionSlug,
  featured,
  search,
  ordering,
  page,
  pageSize,
  category,
}: {
  collectionSlug?: string;
  featured?: string;
  search?: string;
  ordering?: string;
  page?: string;
  pageSize?: number;
  category?:string
}): Promise<ProductsResponse> {
  const query = new URLSearchParams();

  if (collectionSlug) query.set("collections", collectionSlug);
  if (category) query.set("category", category);

  const featuredValue = parseFeaturedParam(featured);
  if (featuredValue) query.set("featured", featuredValue);

  query.set("ordering", isOrderingValue(ordering) ? ordering : DEFAULT_ORDERING);
  query.set("page", String(parsePageParam(page)));
  query.set("page_size", String(pageSize ?? PRODUCTS_PAGE_SIZE));

  const trimmedSearch = search?.trim();
  if (trimmedSearch) query.set("search", trimmedSearch);

  const tags = ["products"];

  if (collectionSlug) tags.push(`collection:${collectionSlug}`);
  if (category) tags.push(`category:${category}`);

  const res = await fetch(`${backend}/api/products/?${query.toString()}`, {
    next: { revalidate: 300, tags },
  });

  if (!res.ok) throw new Error("Failed to fetch products");

  return res.json();
}

type CollectionListOptions = {
  ordering?: string;
  page?: number;
  pageSize?: number;
};

async function fetchCollectionList(
  resource: "collections" | "categories",
  { ordering = "slug", page = 1, pageSize = 100 }: CollectionListOptions = {},
): Promise<Collection[] | null> {
  const query = new URLSearchParams({
    ordering,
    page: String(page),
    page_size: String(pageSize),
  });

  const res = await fetch(`${backend}/api/${resource}/?${query.toString()}`, {
    next: { revalidate: 300, tags: [resource] },
  });

  if (!res.ok) return null;

  const data: CollectionResponse = await res.json();
  return data.results;
}

export async function getStoreCollections(): Promise<Collection[]> {
  return (await fetchCollectionList("collections")) ?? [];
}

export async function getStoreCategories(): Promise<Collection[]> {
  return (await fetchCollectionList("categories")) ?? [];
}

/** Latest collections for the homepage; `null` distinguishes a request failure from an empty list. */
export async function getLatestCollections(
  limit = 2,
): Promise<Collection[] | null> {
  return fetchCollectionList("collections", {
    ordering: "-created_at",
    pageSize: limit,
  });
}

/** Categories for the homepage; `null` distinguishes a request failure from an empty list. */
export async function getFeaturedCategories(
  limit = 8,
): Promise<Collection[] | null> {
  return fetchCollectionList("categories", {
    pageSize: limit,
  });
}

export async function getCollectionBySlug(
  slug: string,
): Promise<Callection | null> {
  const res = await fetch(
    `${backend}/api/collections/${encodeURIComponent(slug)}`,
    {
      next: {
        revalidate: 300,
        tags: ["collections", `collection:${slug}`],
      },
    },
  );

  if (!res.ok) return null;

  return res.json();
}

export async function getCategoryBySlug(
  slug: string,
): Promise<Callection | null> {
  const res = await fetch(
    `${backend}/api/categories/${encodeURIComponent(slug)}`,
    {
      next: {
        revalidate: 300,
        tags: ["categories", `category:${slug}`],
      },
    },
  );

  if (!res.ok) return null;

  return res.json();
}

export async function getProductBySlug(
  slug: string,
  options: { fresh?: boolean } = {},
): Promise<Product | null> {
  const res = await fetch(
    `${backend}/api/products/${encodeURIComponent(slug)}`,
    options.fresh
      ? { cache: "no-store" }
      : {
          next: {
            revalidate: 300,
            tags: ["products", `product:${slug}`],
          },
        },
  );

  if (!res.ok) return null;

  return res.json() as Promise<Product>;
}

export type StoreQueryState = {
  search?: string;
  ordering?: string;
  featured?: string;
  page?: string;
};

/** Builds a `key=value&…` query string, dropping defaults/empties so URLs stay clean.
 * Any key explicitly passed in `overrides` replaces the current value; omit a key from
 * `overrides` to keep it, or pass `undefined` to clear it. */
export function buildStoreQuery(
  current: StoreQueryState,
  overrides: Partial<StoreQueryState>,
): string {
  const next: StoreQueryState = { ...current, ...overrides };
  const query = new URLSearchParams();

  if (next.search?.trim()) query.set("search", next.search.trim());
  if (next.ordering && next.ordering !== DEFAULT_ORDERING) query.set("ordering", next.ordering);
  if (next.featured === "true" || next.featured === "false") query.set("featured", next.featured);
  if (next.page && next.page !== "1") query.set("page", next.page);

  const qs = query.toString();
  return qs ? `?${qs}` : "";
}
