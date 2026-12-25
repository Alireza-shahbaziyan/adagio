import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getProductBySlug,
  getRecommendedProducts,
  getStoreProducts,
} from "@/lib/store";
import type { Product, ProductsResponse } from "@/types/products";
import type { Locale } from "@/lib/i18n/config";

const LOCALES: Locale[] = ["fa", "en", "ar", "ru"];

function makeProduct(slug: string): Product {
  return {
    id: slug.length + 1,
    title: `Product ${slug}`,
    slug,
    short_description: "",
    featured: false,
    published_at: "2026-01-01T00:00:00Z",
    images: [],
    variants: [],
  };
}

function productsResponse(products: Product[]): ProductsResponse {
  return {
    count: products.length,
    next: null,
    previous: null,
    results: products,
  };
}

function okJson(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

function fetchedUrls(fetchMock: ReturnType<typeof vi.fn>): string[] {
  return fetchMock.mock.calls.map((call) => String(call[0] as string));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("product language parameter", () => {
  it("requests the product list in the selected language", async () => {
    for (const locale of LOCALES) {
      const fetchMock = vi.fn().mockResolvedValue(okJson(productsResponse([])));
      vi.stubGlobal("fetch", fetchMock);

      await getStoreProducts({ locale, page: "1" });

      expect(fetchedUrls(fetchMock)[0]).toContain(`lang=${locale}`);
    }
  });

  it("requests a single product in the selected language", async () => {
    for (const locale of LOCALES) {
      const fetchMock = vi
        .fn()
        .mockResolvedValue(okJson({ id: 1, title: "P", slug: "p" }));
      vi.stubGlobal("fetch", fetchMock);

      await getProductBySlug("p", { locale });

      expect(fetchedUrls(fetchMock)[0]).toContain(`lang=${locale}`);
    }
  });

  it("fetches recommendations in the currently selected language", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        okJson(productsResponse([makeProduct("a"), makeProduct("current")])),
      );
    vi.stubGlobal("fetch", fetchMock);

    const items = await getRecommendedProducts({
      locale: "en",
      slug: "current",
    });

    expect(fetchedUrls(fetchMock)[0]).toContain("lang=en");
    expect(items.map((item) => item.slug)).toEqual(["a"]);
  });

  it("refreshes recommendations when the language changes", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(okJson(productsResponse([makeProduct("a")])));
    vi.stubGlobal("fetch", fetchMock);

    await getRecommendedProducts({ locale: "en", slug: "current" });
    await getRecommendedProducts({ locale: "ru", slug: "current" });

    const urls = fetchedUrls(fetchMock);
    expect(urls[0]).toContain("lang=en");
    expect(urls[1]).toContain("lang=ru");
  });

  it("falls back to a store-wide list when the category has no results", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(okJson(productsResponse([])))
      .mockResolvedValueOnce(okJson(productsResponse([makeProduct("fallback")])));
    vi.stubGlobal("fetch", fetchMock);

    const items = await getRecommendedProducts({
      locale: "ar",
      slug: "current",
      categorySlug: "empty-category",
    });

    const urls = fetchedUrls(fetchMock);
    expect(urls).toHaveLength(2);
    expect(urls[0]).toContain("category=empty-category");
    expect(urls[1]).not.toContain("category=");
    expect(urls.every((url) => url.includes("lang=ar"))).toBe(true);
    expect(items.map((item) => item.slug)).toEqual(["fallback"]);
  });

  it("returns no recommendations instead of throwing when the request fails", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      getRecommendedProducts({ locale: "fa", slug: "current" }),
    ).resolves.toEqual([]);
  });
});
