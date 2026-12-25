import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

import { GET, POST } from "@/app/api/reviews/route";

function listRequest(search = "") {
  return new NextRequest(`http://localhost:3030/api/reviews${search}`, {
    method: "GET",
    headers: { cookie: "sessionid=test-session; csrftoken=test-csrf" },
  });
}

function createRequest(body: unknown, search = "") {
  return new NextRequest(`http://localhost:3030/api/reviews${search}`, {
    method: "POST",
    headers: {
      cookie: "sessionid=test-session; csrftoken=test-csrf",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("GET /api/reviews", () => {
  it("forwards the documented lang and page parameters", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ count: 0, next: null, previous: null, results: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(listRequest("?lang=en&page=2"));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toContain("/api/reviews/");
    expect(String(url)).toContain("lang=en");
    expect(String(url)).toContain("page=2");
    expect(response.status).toBe(200);
  });

  it("keeps the localized fallback when the backend fails without a body", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(listRequest("?lang=fa"));

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      detail: "درخواست ناموفق بود.",
    });
  });
});

describe("POST /api/reviews", () => {
  it("forwards the review payload with CSRF and lang", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ id: 5, product: "test-product", rating: 4, comment: "Nice" }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const body = { product: "test-product", rating: 4, comment: "Nice" };
    const response = await POST(createRequest(body, "?lang=ar"));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toContain("/api/reviews/");
    expect(String(url)).toContain("lang=ar");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual(body);

    const headers = new Headers(init.headers);
    expect(headers.get("X-CSRFToken")).toBe("test-csrf");
    expect(headers.get("Cookie")).toContain("sessionid=test-session");
    expect(headers.get("Referer")).not.toBeNull();

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      id: 5,
      product: "test-product",
      rating: 4,
      comment: "Nice",
    });
  });

  it("passes backend validation errors through unchanged", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ rating: ["امتیاز باید بین ۱ و ۵ باشد."] }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(createRequest({ product: "p", rating: 9, comment: "" }));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      rating: ["امتیاز باید بین ۱ و ۵ باشد."],
    });
  });
});
