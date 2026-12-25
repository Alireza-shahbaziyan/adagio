import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

import { DELETE, GET, PATCH, PUT } from "@/app/api/reviews/[id]/route";

const routeContext = {
  params: Promise.resolve({ id: "21" }),
};

function detailRequest(method: "GET" | "PUT" | "PATCH" | "DELETE", body?: unknown) {
  return new NextRequest("http://localhost:3030/api/reviews/21?lang=en", {
    method,
    headers: {
      cookie: "sessionid=test-session; csrftoken=test-csrf",
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("/api/reviews/[id]", () => {
  it("GET forwards the id and lang", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ id: 21, rating: 5 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(detailRequest("GET"), routeContext);

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toContain("/api/reviews/21/");
    expect(String(url)).toContain("lang=en");
    expect(response.status).toBe(200);
  });

  it("PUT sends the full ReviewWrite payload", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ id: 21, product: "p", rating: 5, comment: "c" }));
    vi.stubGlobal("fetch", fetchMock);

    const payload = { product: "p", rating: 5, comment: "c" };
    const response = await PUT(detailRequest("PUT", payload), routeContext);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toContain("/api/reviews/21/");
    expect(init.method).toBe("PUT");
    expect(JSON.parse(String(init.body))).toEqual(payload);
    expect(response.status).toBe(200);
  });

  it("PATCH sends only the changed fields with CSRF and lang", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ id: 21, product: "p", rating: 2, comment: "c" }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await PATCH(
      detailRequest("PATCH", { rating: 2 }),
      routeContext,
    );

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toContain("/api/reviews/21/");
    expect(String(url)).toContain("lang=en");
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(String(init.body))).toEqual({ rating: 2 });

    const headers = new Headers(init.headers);
    expect(headers.get("X-CSRFToken")).toBe("test-csrf");

    expect(response.status).toBe(200);
  });

  it("DELETE forwards the deletion and the empty 204 body", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await DELETE(detailRequest("DELETE"), routeContext);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toContain("/api/reviews/21/");
    expect(init.method).toBe("DELETE");
    expect(response.status).toBe(204);
  });

  it("keeps ownership errors from the backend", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ detail: "شما اجازه ویرایش این مورد را ندارید." }, 403));
    vi.stubGlobal("fetch", fetchMock);

    const response = await PATCH(
      detailRequest("PATCH", { rating: 1 }),
      routeContext,
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      detail: "شما اجازه ویرایش این مورد را ندارید.",
    });
  });
});
