// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

import { GET, PATCH } from "@/app/api/auth/me/route";

const USER = {
  id: 7,
  phone: "09120000000",
  full_name: "Test User",
  avatar: "/media/avatars/avatar.png",
};

const COOKIE = "sessionid=test-session; csrftoken=test-csrf";

function multipartRequest(options: { includeAvatar?: boolean } = {}) {
  const boundary = "----jolfa-test-boundary";
  const parts: string[] = [];

  parts.push(
    `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="full_name"\r\n\r\n` +
      `Test User\r\n`,
  );

  if (options.includeAvatar !== false) {
    parts.push(
      `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="avatar"; filename="avatar.png"\r\n` +
        `Content-Type: image/png\r\n\r\n` +
        `PNGDATA\r\n`,
    );
  }

  parts.push(`--${boundary}--\r\n`);
  const body = parts.join("");

  return new NextRequest("http://localhost:3030/api/auth/me", {
    method: "PATCH",
    headers: {
      cookie: COOKIE,
      "content-type": `multipart/form-data; boundary=${boundary}`,
      "content-length": String(Buffer.byteLength(body)),
    },
    body,
  });
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("PATCH /api/auth/me multipart forwarding", () => {
  it("forwards the complete multipart body with text fields and file metadata", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(USER));
    vi.stubGlobal("fetch", fetchMock);

    const response = await PATCH(multipartRequest());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(USER);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toMatch(/\/api\/auth\/me\/$/);
    expect(init.method).toBe("PATCH");
    expect(init.body).toBeInstanceOf(FormData);

    const forwarded = init.body as FormData;
    expect(forwarded.get("full_name")).toBe("Test User");
    const avatar = forwarded.get("avatar");
    expect(avatar).toBeInstanceOf(File);
    const file = avatar as File;
    expect(file.name).toBe("avatar.png");
    expect(file.type).toBe("image/png");
    expect(file.size).toBe("PNGDATA".length);

    const headers = new Headers(init.headers);
    expect(headers.get("Cookie")).toContain("sessionid=test-session");
    expect(headers.get("X-CSRFToken")).toBe("test-csrf");
    expect(headers.get("Referer")).not.toBeNull();
    // FormData must let fetch generate the boundary; incoming framing headers
    // must never be copied manually.
    expect(headers.get("Content-Type")).toBeNull();
    expect(headers.get("Content-Length")).toBeNull();
  });

  it("forwards text-only profile updates through JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(USER));
    vi.stubGlobal("fetch", fetchMock);

    const response = await PATCH(
      new NextRequest("http://localhost:3030/api/auth/me", {
        method: "PATCH",
        headers: {
          cookie: COOKIE,
          "content-type": "application/json",
        },
        body: JSON.stringify({ full_name: "New Name" }),
      }),
    );

    expect(response.status).toBe(200);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({ full_name: "New Name" });
    expect(new Headers(init.headers).get("Content-Type")).toBe("application/json");
  });

  it("passes backend validation errors through with their status", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ avatar: ["Unsupported image format."] }, 400),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await PATCH(multipartRequest());

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      avatar: ["Unsupported image format."],
    });
  });

  it("returns 400 for malformed or missing request bodies", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const badJson = await PATCH(
      new NextRequest("http://localhost:3030/api/auth/me", {
        method: "PATCH",
        headers: { cookie: COOKIE, "content-type": "application/json" },
        body: "{not-json",
      }),
    );
    expect(badJson.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();

    const arrayJson = await PATCH(
      new NextRequest("http://localhost:3030/api/auth/me", {
        method: "PATCH",
        headers: { cookie: COOKIE, "content-type": "application/json" },
        body: JSON.stringify([]),
      }),
    );
    expect(arrayJson.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("maps network failures to 502 and timeouts to 504", async () => {
    const networkFetch = vi.fn().mockRejectedValue(new TypeError("fetch failed"));
    vi.stubGlobal("fetch", networkFetch);
    const networkResponse = await PATCH(multipartRequest());
    expect(networkResponse.status).toBe(502);

    const timeoutError = Object.assign(new Error("This operation was aborted"), {
      name: "TimeoutError",
    });
    const timeoutFetch = vi.fn().mockRejectedValue(timeoutError);
    vi.stubGlobal("fetch", timeoutFetch);
    const timeoutResponse = await PATCH(multipartRequest());
    expect(timeoutResponse.status).toBe(504);
  });
});

describe("GET /api/auth/me", () => {
  it("forwards authentication cookies to the backend", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(USER));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(
      new NextRequest("http://localhost:3030/api/auth/me", {
        method: "GET",
        headers: { cookie: COOKIE },
      }),
    );

    expect(response.status).toBe(200);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toMatch(/\/api\/auth\/me\/$/);
    expect(new Headers(init.headers).get("Cookie")).toContain("sessionid=test-session");
  });
});
