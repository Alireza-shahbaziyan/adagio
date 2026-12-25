import type {
  Product as ProductSummary,
  ProductsResponse,
} from "@/types/products";
import type { CategoriesResponse, CategoryDetail, CategoryList } from "@/types/category";
import type { Product } from "@/types/singleProduct";
import type { Locale } from "@/lib/i18n/config";
import type { MessageKey } from "@/lib/i18n/messages";
import { backend } from "@/utils/getURL";

export const PRODUCTS_PAGE_SIZE = 20;

export const ORDERING_VALUES = [
  "-published_at",
  "published_at",
  "title",
  "price",
  "-price",
] as const;

export type OrderingValue = (typeof ORDERING_VALUES)[number];
export const DEFAULT_ORDERING: OrderingValue = "-published_at";

export const ORDERING_OPTIONS: ReadonlyArray<{
  value: OrderingValue;
  labelKey: MessageKey;
}> = [
  { value: "-published_at", labelKey: "productsOrderNewest" },
  { value: "published_at", labelKey: "productsOrderOldest" },
  { value: "title", labelKey: "productsOrderTitle" },
  { value: "price", labelKey: "productsOrderPriceAsc" },
  { value: "-price", labelKey: "productsOrderPriceDesc" },
];

export function isOrderingValue(
  value: string | undefined | null,
): value is OrderingValue {
  return Boolean(
    value && (ORDERING_VALUES as readonly string[]).includes(value),
  );
}

export function resolveOrdering(value: string | undefined | null): OrderingValue {
  return isOrderingValue(value) ? value : DEFAULT_ORDERING;
}

export type FeaturedFilter = "true" | "false" | undefined;

export function parseFeaturedParam(value: string | undefined): FeaturedFilter {
  return value === "true" || value === "false" ? value : undefined;
}

export function parseInStockParam(value: string | undefined): FeaturedFilter {
  return value === "true" || value === "false" ? value : undefined;
}

export function parsePageParam(value: string | undefined): number {
  const page = Number(value);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

function buildProductsQuery({
  locale,
  category,
  featured,
  inStock,
  search,
  ordering,
  page,
  pageSize,
}: {
  locale: Locale;
  category?: string;
  featured?: string;
  inStock?: string;
  search?: string;
  ordering?: string;
  page?: string;
  pageSize?: number;
}): string {
  const query = new URLSearchParams();
  query.set("lang", locale);
  query.set("ordering", resolveOrdering(ordering));
  query.set("page", String(parsePageParam(page)));
  query.set("page_size", String(pageSize ?? PRODUCTS_PAGE_SIZE));

  if (category?.trim()) query.set("category", category.trim());
  const featuredValue = parseFeaturedParam(featured);
  if (featuredValue) query.set("featured", featuredValue);
  const stockValue = parseInStockParam(inStock);
  if (stockValue) query.set("in_stock", stockValue);
  const trimmedSearch = search?.trim();
  if (trimmedSearch) query.set("search", trimmedSearch);

  return query.toString();
}

export async function getStoreProducts({
  locale = "fa",
  category,
  featured,
  inStock,
  search,
  ordering,
  page,
  pageSize,
}: {
  locale?: Locale;
  category?: string;
  featured?: string;
  inStock?: string;
  search?: string;
  ordering?: string;
  page?: string;
  pageSize?: number;
}): Promise<ProductsResponse> {
  const query = buildProductsQuery({
    locale,
    category,
    featured,
    inStock,
    search,
    ordering,
    page,
    pageSize,
  });

  const tags = ["products"];
  if (category) tags.push(`category:${category}`);

  const res = await fetch(`${backend}/api/products/?${query}`, {
    next: { revalidate: 300, tags },
  });

  if (!res.ok) throw new Error(`Failed to fetch products (${res.status})`);
  return res.json() as Promise<ProductsResponse>;
}

/**
 * Recommended products for a product detail page.
 *
 * Recommendations are always fetched with the backend's documented `lang`
 * query parameter set to the currently selected locale (see
 * `buildProductsQuery` above), so they are returned in the same language as
 * the product being viewed and refresh whenever the user switches language.
 */
export async function getRecommendedProducts({
  locale = "fa",
  slug,
  categorySlug,
  limit = 4,
}: {
  locale?: Locale;
  slug: string;
  categorySlug?: string;
  limit?: number;
}): Promise<ProductSummary[]> {
  async function fetchList(category?: string): Promise<ProductSummary[]> {
    const response = await getStoreProducts({
      locale,
      category,
      page: "1",
      pageSize: limit + 1,
    });
    return (response.results ?? [])
      .filter((item) => item.slug !== slug)
      .slice(0, limit);
  }

  try {
    const items = await fetchList(categorySlug);
    if (items.length > 0 || !categorySlug) return items;
  } catch {
    if (!categorySlug) return [];
  }

  try {
    return await fetchList();
  } catch {
    return [];
  }
}

export type CategoryListOptions = {
  locale?: Locale;
  ordering?: string;
  page?: number;
  pageSize?: number;
  search?: string;
};

export async function getStoreCategories({
  locale = "fa",
  ordering = "slug",
  page = 1,
  pageSize = 100,
  search,
}: CategoryListOptions = {}): Promise<CategoryList[]> {
  const response = await getCategoriesPage({
    locale,
    ordering,
    page,
    pageSize,
    search,
  });
  return response.results;
}

export async function getCategoriesPage({
  locale = "fa",
  ordering = "slug",
  page = 1,
  pageSize = 24,
  search,
}: CategoryListOptions = {}): Promise<CategoriesResponse> {
  const query = new URLSearchParams({
    lang: locale,
    ordering,
    page: String(Math.max(1, Math.floor(page))),
    page_size: String(pageSize),
  });
  if (search?.trim()) query.set("search", search.trim());

  const res = await fetch(`${backend}/api/categories/?${query.toString()}`, {
    next: { revalidate: 300, tags: ["categories"] },
  });

  if (!res.ok) throw new Error(`Failed to fetch categories (${res.status})`);
  return res.json() as Promise<CategoriesResponse>;
}

export async function getCategoryBySlug(
  slug: string,
  locale: Locale = "fa",
): Promise<CategoryDetail | null> {
  const res = await fetch(
    `${backend}/api/categories/${encodeURIComponent(slug)}/?lang=${locale}`,
    {
      next: {
        revalidate: 300,
        tags: ["categories", `category:${slug}`],
      },
    },
  );

  if (!res.ok) return null;
  return res.json() as Promise<CategoryDetail>;
}

export async function getProductBySlug(
  slug: string,
  options: { locale?: Locale; fresh?: boolean } = {},
): Promise<Product | null> {
  const locale = options.locale ?? "fa";
  const url = `${backend}/api/products/${encodeURIComponent(slug)}/?lang=${locale}`;

  const res = await fetch(
    url,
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
  category?: string;
  ordering?: string;
  featured?: string;
  in_stock?: string;
  page?: string;
};

/** Builds a clean query string; defaults and empty values are omitted. */
export function buildStoreQuery(
  current: StoreQueryState,
  overrides: Partial<StoreQueryState>,
): string {
  const next: StoreQueryState = { ...current, ...overrides };
  const query = new URLSearchParams();

  if (next.search?.trim()) query.set("search", next.search.trim());
  if (next.category?.trim()) query.set("category", next.category.trim());
  if (next.ordering && next.ordering !== DEFAULT_ORDERING) {
    query.set("ordering", next.ordering);
  }
  if (next.featured === "true" || next.featured === "false") {
    query.set("featured", next.featured);
  }
  if (next.in_stock === "true" || next.in_stock === "false") {
    query.set("in_stock", next.in_stock);
  }
  if (next.page && next.page !== "1") query.set("page", next.page);

  const qs = query.toString();
  return qs ? `?${qs}` : "";
}
