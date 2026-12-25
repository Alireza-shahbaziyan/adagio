import { afterEach, describe, expect, it, vi } from "vitest";

import {
  buildSitemap,
  type SitemapFetch,
} from "./sitemap";
import { SITE_URL } from "./site";
import { LOCALES } from "@/lib/i18n/config";

const API_URL = "https://api.adagiostyle.ir";

function jsonResponse(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

function urls(entries: Awaited<ReturnType<typeof buildSitemap>>) {
  return entries.map((entry) => entry.url);
}

function makeFetch(
  overrides: Partial<Record<string, () => Response | Promise<Response>>> = {},
): SitemapFetch {
  return async (url) => {
    if (overrides[url]) return overrides[url]();

    if (url.includes("/seo/sitemap/products/")) {
      return jsonResponse([
        {
          slug: "basic-black-tshirt",
          updated_at: "2026-11-01T15:51:09.415251+03:30",
        },
      ]);
    }

    if (url.includes("/seo/sitemap/collections/")) {
      return jsonResponse([
        {
          slug: "basic",
          updated_at: "2026-08-19T17:07:28.772469+03:30",
        },
      ]);
    }

    if (url.includes("/seo/sitemap/categories/")) {
      return jsonResponse([
        {
          slug: "t-shirts-and-polo-shirts",
          updated_at: "2026-11-02T19:43:56.356926+03:30",
        },
      ]);
    }

    if (url.includes("/seo/sitemap/posts/")) {
      return jsonResponse([
        {
          slug: "dream-pop",
          updated_at: "2026-11-01T16:10:29.764697+03:30",
        },
      ]);
    }

    return jsonResponse([]);
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("buildSitemap", () => {
  it("uses canonical URLs and never the obsolete /store detail paths", async () => {
    const entries = await buildSitemap(makeFetch(), {
      apiUrl: API_URL,
    });
    const allUrls = urls(entries);

    expect(allUrls).toContain(SITE_URL);
    expect(allUrls).toContain(`${SITE_URL}/products`);
    expect(allUrls).toContain(`${SITE_URL}/blog`);
    expect(allUrls).toContain(`${SITE_URL}/about`);
    expect(allUrls).toContain(
      `${SITE_URL}/products/basic-black-tshirt`,
    );
    expect(allUrls).toContain(
      `${SITE_URL}/categories/t-shirts-and-polo-shirts`,
    );
    expect(allUrls).toContain(`${SITE_URL}/blog/dream-pop`);

    // Collections are excluded from the sitemap entirely (routes contract §4).
    expect(allUrls.join("\n")).not.toContain("/collections/");
    expect(allUrls.join("\n")).not.toContain("/store/products/");
    expect(allUrls.join("\n")).not.toContain("/store/collections/");
    expect(allUrls.join("\n")).not.toContain("/store/categories/");
    expect(allUrls.join("\n")).not.toContain("/store/blog");
  });

  it("excludes private, transactional, auth and account routes", async () => {
    const allUrls = urls(
      await buildSitemap(makeFetch(), { apiUrl: API_URL }),
    ).join("\n");

    for (const privatePath of [
      "/cart",
      "/wishlist",
      "/login",
      "/profile",
      "/orders",
      "/store/cart",
      "/store/wishlist",
      "/store/orders",
    ]) {
      expect(allUrls).not.toContain(privatePath);
    }
  });

  it("prevents duplicate URLs and keeps the newest lastModified", async () => {
    const fetchMock = makeFetch({
      [`${API_URL}/api/seo/sitemap/products/`]: () =>
        jsonResponse([
          {
            slug: "duplicate",
            updated_at: "2026-01-01T00:00:00.000Z",
          },
          {
            slug: "duplicate",
            updated_at: "2026-12-01T00:00:00.000Z",
          },
        ]),
    });

    const entries = await buildSitemap(fetchMock, {
      apiUrl: API_URL,
    });
    // The backend rows collapse into one entry per language, all carrying the
    // newest lastModified of the duplicates.
    const duplicateEntries = entries.filter((entry) =>
      entry.url.endsWith("/products/duplicate"),
    );

    expect(duplicateEntries).toHaveLength(LOCALES.length);
    for (const entry of duplicateEntries) {
      expect(String(entry.lastModified)).toBe("2026-12-01T00:00:00.000Z");
    }
  });

  it("uses valid ISO dates for lastModified", async () => {
    const entries = await buildSitemap(makeFetch(), {
      apiUrl: API_URL,
    });

    for (const entry of entries) {
      if (!entry.lastModified) continue;

      const time = new Date(String(entry.lastModified)).getTime();
      expect(Number.isNaN(time)).toBe(false);
      expect(
        new Date(String(entry.lastModified)).toISOString(),
      ).toBe(String(entry.lastModified));
    }
  });

  it("serves the remaining sitemap when one backend endpoint fails", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchMock = makeFetch({
      [`${API_URL}/api/seo/sitemap/products/`]: () => {
        throw new Error("backend down");
      },
    });

    const entries = await buildSitemap(fetchMock, {
      apiUrl: API_URL,
    });
    const allUrls = urls(entries);

    expect(allUrls).toContain(SITE_URL);
    expect(allUrls).toContain(`${SITE_URL}/blog/dream-pop`);
    expect(allUrls.join("\n")).not.toContain("/products/");
    expect(warn).toHaveBeenCalled();
  });

  it("supports paginated sitemap responses without duplicate requests", async () => {
    const requests: string[] = [];
    const fetchMock: SitemapFetch = async (url, init) => {
      requests.push(url);

      if (url.includes("/seo/sitemap/products/")) {
        expect(init.next?.tags).toContain("sitemap");
        expect(init.next?.tags).toContain("products");

        if (url.includes("page=2")) {
          return jsonResponse([
            {
              slug: "second-page-product",
              updated_at: "2026-12-02T10:00:00.000Z",
            },
          ]);
        }

        return jsonResponse({
          count: 2,
          next: "https://api.adagiostyle.ir/api/seo/sitemap/products/?page=2",
          results: [
            {
              slug: "first-page-product",
              updated_at: "2026-12-01T10:00:00.000Z",
            },
          ],
        });
      }

      return jsonResponse([]);
    };

    const entries = await buildSitemap(fetchMock, {
      apiUrl: API_URL,
    });
    const allUrls = urls(entries);

    expect(allUrls).toContain(
      `${SITE_URL}/products/first-page-product`,
    );
    expect(allUrls).toContain(
      `${SITE_URL}/products/second-page-product`,
    );
    expect(
      requests.filter((url) => url.includes("/seo/sitemap/products/")),
    ).toHaveLength(2);
  });

  it("handles an unreachable backend without throwing", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchMock: SitemapFetch = async () => {
      throw new Error("network failure");
    };

    await expect(
      buildSitemap(fetchMock, { apiUrl: API_URL }),
    ).resolves.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ url: SITE_URL }),
      ]),
    );
    // One warning for products, one for categories and one per locale of posts.
    expect(warn).toHaveBeenCalledTimes(2 + LOCALES.length);
  });
});
