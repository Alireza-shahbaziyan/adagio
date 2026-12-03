import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { NextRequest } from "next/server";

const { revalidateTagMock, revalidatePathMock } = vi.hoisted(() => ({
  revalidateTagMock: vi.fn(),
  revalidatePathMock: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidateTag: revalidateTagMock,
  revalidatePath: revalidatePathMock,
}));

import { POST } from "./route";

function request(
  body: unknown,
  secret?: string,
  header: "authorization" | "x-revalidate-secret" = "authorization",
): NextRequest {
  const headers = new Headers({
    "Content-Type": "application/json",
  });

  if (secret) {
    headers.set(
      header,
      header === "authorization" ? `Bearer ${secret}` : secret,
    );
  }

  return new NextRequest(
    "https://adagiostyle.ir/api/revalidate",
    {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    },
  );
}

beforeEach(() => {
  vi.stubEnv("SEO_REVALIDATE_SECRET", "test-secret");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("POST /api/revalidate", () => {
  it("rejects missing and incorrect secrets without touching caches", async () => {
    const missing = await POST(
      request({ type: "product", slug: "test-product" }),
    );
    const wrong = await POST(
      request(
        { type: "product", slug: "test-product" },
        "wrong-secret",
      ),
    );
    const wrongHeader = await POST(
      request(
        { type: "product", slug: "test-product" },
        "wrong-secret",
        "x-revalidate-secret",
      ),
    );

    expect(missing.status).toBe(401);
    expect(wrong.status).toBe(401);
    expect(wrongHeader.status).toBe(401);
    expect(revalidateTagMock).not.toHaveBeenCalled();
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });

  it("fails closed when the secret is not configured", async () => {
    vi.stubEnv("SEO_REVALIDATE_SECRET", "");

    const response = await POST(
      request({ type: "all" }, "anything"),
    );

    expect(response.status).toBe(503);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("revalidates product tags, detail paths and the sitemap", async () => {
    const response = await POST(
      request(
        {
          type: "product",
          slug: "basic-black-tshirt",
          action: "updated",
        },
        "test-secret",
      ),
    );
    const body = (await response.json()) as {
      revalidated: boolean;
      tags: string[];
      paths: string[];
      timestamp: string;
    };

    expect(response.status).toBe(200);
    expect(body.revalidated).toBe(true);
    expect(body.tags).toEqual(
      expect.arrayContaining([
        "sitemap",
        "products",
        "product:basic-black-tshirt",
      ]),
    );
    expect(body.paths).toEqual(
      expect.arrayContaining([
        "/sitemap.xml",
        "/products/basic-black-tshirt",
        "/store/products/basic-black-tshirt",
      ]),
    );
    expect(revalidateTagMock).toHaveBeenCalledWith("sitemap");
    expect(revalidateTagMock).toHaveBeenCalledWith("products");
    expect(revalidateTagMock).toHaveBeenCalledWith(
      "product:basic-black-tshirt",
    );
    expect(revalidatePathMock).toHaveBeenCalledWith(
      "/sitemap.xml",
    );
    expect(
      Number.isNaN(new Date(body.timestamp).getTime()),
    ).toBe(false);
  });

  it("accepts the x-revalidate-secret header", async () => {
    const response = await POST(
      request(
        { type: "post", slug: "dream-pop" },
        "test-secret",
        "x-revalidate-secret",
      ),
    );

    expect(response.status).toBe(200);
    expect(revalidateTagMock).toHaveBeenCalledWith(
      "post:dream-pop",
    );
    expect(revalidatePathMock).toHaveBeenCalledWith(
      "/blog/dream-pop",
    );
  });

  it("maps the category entity to the categories cache tag", async () => {
    const response = await POST(
      request(
        { type: "category", slug: "t-shirts-and-polo-shirts" },
        "test-secret",
      ),
    );

    expect(response.status).toBe(200);
    expect(revalidateTagMock).toHaveBeenCalledWith("categories");
    expect(revalidateTagMock).not.toHaveBeenCalledWith("categorys");
    expect(revalidatePathMock).toHaveBeenCalledWith(
      "/categories/t-shirts-and-polo-shirts",
    );
  });

  it("revalidates the whole sitemap for an all request", async () => {
    const response = await POST(
      request({ type: "all" }, "test-secret"),
    );

    expect(response.status).toBe(200);
    expect(revalidateTagMock).toHaveBeenCalledWith("products");
    expect(revalidateTagMock).toHaveBeenCalledWith("collections");
    expect(revalidateTagMock).toHaveBeenCalledWith("categories");
    expect(revalidateTagMock).toHaveBeenCalledWith("posts");
    expect(revalidateTagMock).toHaveBeenCalledWith("sitemap");
  });

  it("rejects invalid payloads and path traversal attempts", async () => {
    const invalidType = await POST(
      request({ type: "unknown" }, "test-secret"),
    );
    const traversal = await POST(
      request(
        { type: "product", slug: "../../etc/passwd" },
        "test-secret",
      ),
    );
    const invalidJson = await POST(
      new NextRequest("https://adagiostyle.ir/api/revalidate", {
        method: "POST",
        headers: {
          Authorization: "Bearer test-secret",
          "Content-Type": "application/json",
        },
        body: "{",
      }),
    );

    expect(invalidType.status).toBe(400);
    expect(traversal.status).toBe(400);
    expect(invalidJson.status).toBe(400);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });
});
