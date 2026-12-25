import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

import { GET } from "@/app/api/products/[slug]/reviews/route";

const routeContext = {
  params: Promise.resolve({ slug: "test-product" }),
};

function listRequest(search = "") {
  return new NextRequest(
    `http://localhost:3030/api/products/test-product/reviews${search}`,
    {
      method: "GET",
      headers: { cookie: "sessionid=test-session; csrftoken=test-csrf" },
    },
  );
}

function reviewsPage() {
  return new Response(
    JSON.stringify({ count: 0, next: null, previous: null, results: [] }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("GET /api/products/[slug]/reviews", () => {
  it("forwards the slug plus documented lang, page and page_size", async () => {
    const fetchMock = vi.fn().mockResolvedValue(reviewsPage());
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(listRequest("?lang=en&page=2&page_size=10"), routeContext);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toContain("/api/products/test-product/reviews/");
    expect(String(url)).toContain("lang=en");
    expect(String(url)).toContain("page=2");
    expect(String(url)).toContain("page_size=10");
    expect(response.status).toBe(200);
  });

  it("encodes unusual slugs safely", async () => {
    const fetchMock = vi.fn().mockResolvedValue(reviewsPage());
    vi.stubGlobal("fetch", fetchMock);

    await GET(listRequest("?lang=fa"), {
      params: Promise.resolve({ slug: "product/one" }),
    });

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toContain("/api/products/product%2Fone/reviews/");
    expect(String(url)).toContain("lang=fa");
  });

  it("keeps the localized fallback when the backend fails without a body", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(listRequest("?lang=fa"), routeContext);

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      detail: "درخواست ناموفق بود.",
    });
  });
});
