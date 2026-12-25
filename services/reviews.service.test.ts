import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiClientError } from "@/lib/api-client";
import {
  createReview,
  deleteReview,
  getProductReviews,
  getReview,
  getReviews,
  patchReview,
  updateReview,
} from "@/services/reviews.service";

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function calls(fetchMock: ReturnType<typeof vi.fn>): [string, RequestInit][] {
  return fetchMock.mock.calls.map(
    (call) => [String(call[0]), (call[1] ?? {}) as RequestInit] as [string, RequestInit],
  );
}

beforeEach(() => {
  document.cookie = "csrftoken=test-csrf";
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("reviews service", () => {
  it("lists reviews with the selected language and page", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(json({ count: 0, next: null, previous: null, results: [] }));
    vi.stubGlobal("fetch", fetchMock);

    await getReviews("en", { page: 3 });

    const [url, init] = calls(fetchMock)[0];
    expect(url).toContain("/api/reviews?");
    expect(url).toContain("lang=en");
    expect(url).toContain("page=3");
    expect(init.method).toBe("GET");
  });

  it("fetches product reviews for the given slug and language", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(json({ count: 0, next: null, previous: null, results: [] }));
    vi.stubGlobal("fetch", fetchMock);

    await getProductReviews("test-product", "ru", 2, 10);

    const [url, init] = calls(fetchMock)[0];
    expect(url).toContain("/api/products/test-product/reviews");
    expect(url).toContain("lang=ru");
    expect(url).toContain("page=2");
    expect(url).toContain("page_size=10");
    expect(init.method).toBe("GET");
  });

  it("creates a review with the documented ReviewWrite payload", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      json({ id: 1, product: "test-product", rating: 4, comment: "Nice" }, 201),
    );
    vi.stubGlobal("fetch", fetchMock);

    const payload = { product: "test-product", rating: 4, comment: "Nice" };
    await createReview(payload, "fa");

    const [url, init] = calls(fetchMock)[0];
    expect(url).toBe("/api/reviews?lang=fa");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual(payload);
    expect(new Headers(init.headers).get("X-CSRFToken")).toBe("test-csrf");
  });

  it("retrieves a single review in the selected language", async () => {
    const fetchMock = vi.fn().mockResolvedValue(json({ id: 9 }));
    vi.stubGlobal("fetch", fetchMock);

    await getReview(9, "ru");

    const [url, init] = calls(fetchMock)[0];
    expect(url).toBe("/api/reviews/9?lang=ru");
    expect(init.method).toBe("GET");
  });

  it("fully updates a review with PUT", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(json({ id: 9, product: "p", rating: 2, comment: "c" }));
    vi.stubGlobal("fetch", fetchMock);

    const payload = { product: "p", rating: 2, comment: "c" };
    await updateReview(9, payload, "ar");

    const [url, init] = calls(fetchMock)[0];
    expect(url).toBe("/api/reviews/9?lang=ar");
    expect(init.method).toBe("PUT");
    expect(JSON.parse(String(init.body))).toEqual(payload);
  });

  it("partially updates a review with PATCH", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(json({ id: 9, product: "p", rating: 1, comment: "c" }));
    vi.stubGlobal("fetch", fetchMock);

    await patchReview(9, { rating: 1 }, "en");

    const [url, init] = calls(fetchMock)[0];
    expect(url).toBe("/api/reviews/9?lang=en");
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(String(init.body))).toEqual({ rating: 1 });
  });

  it("deletes a review", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(deleteReview(9, "fa")).resolves.toBeUndefined();

    const [url, init] = calls(fetchMock)[0];
    expect(url).toBe("/api/reviews/9?lang=fa");
    expect(init.method).toBe("DELETE");
  });

  it("surfaces API validation errors as ApiClientError field errors", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(json({ product: ["محصول یافت نشد."] }, 400));
    vi.stubGlobal("fetch", fetchMock);

    const request = createReview(
      { product: "missing", rating: 3, comment: "x" },
      "fa",
    );

    await expect(request).rejects.toBeInstanceOf(ApiClientError);
    await request.catch((error: unknown) => {
      if (error instanceof ApiClientError) {
        expect(error.status).toBe(400);
        expect(error.fieldErrors).toEqual({ product: ["محصول یافت نشد."] });
      }
    });
  });
});
