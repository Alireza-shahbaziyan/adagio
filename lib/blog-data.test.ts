import { afterEach, describe, expect, it, vi } from "vitest";

import { decodeBlogSlug, getPostBySlug } from "@/lib/blog-data";

const PERSIAN_SLUG = "قهوه-ترک-پودر-قهوه-و-قهوه-فوری";
const ENCODED_SLUG = encodeURIComponent(PERSIAN_SLUG);

function okJson(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("blog post slug handling", () => {
  it("decodes a route-param slug exactly once", () => {
    expect(decodeBlogSlug(ENCODED_SLUG)).toBe(PERSIAN_SLUG);
    expect(decodeBlogSlug(PERSIAN_SLUG)).toBe(PERSIAN_SLUG);
    expect(decodeBlogSlug("  legendary-album  ")).toBe("legendary-album");
    expect(decodeBlogSlug("")).toBe("");
  });

  it("requests the backend with a single-encoded slug and the selected locale", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(okJson({ id: 13, slug: PERSIAN_SLUG, title: "Test" }));
    vi.stubGlobal("fetch", fetchMock);

    const post = await getPostBySlug(ENCODED_SLUG, "fa");

    expect(post?.slug).toBe(PERSIAN_SLUG);
    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain(`/api/blog/posts/${ENCODED_SLUG}/?lang=fa`);
    expect(url).not.toContain("%25D9");
  });

  it("passes the non-Persian locale to the backend detail endpoint", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(okJson({ id: 13, slug: "turkish-coffee", title: "Test" }));
    vi.stubGlobal("fetch", fetchMock);

    await getPostBySlug("turkish-coffee", "en");

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/api/blog/posts/turkish-coffee/?lang=en");
  });

  it("returns null only for a genuine backend 404", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getPostBySlug("missing-post", "fa")).resolves.toBeNull();
  });

  it("surfaces backend failures instead of turning them into 404", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getPostBySlug("existing-post", "fa")).rejects.toThrow(/500/);
  });
});
