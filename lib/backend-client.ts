
import { NextRequest, NextResponse } from "next/server";
import { backend, frontend, referer } from "@/utils/getURL";
import { forwardSetCookie } from "@/utils/forwardSetCookie";
import { apiFallback } from "@/lib/api-fallback";

const MUTATING_METHODS = new Set([
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
]);

function getCookieValue(
  cookieHeader: string,
  name: string,
): string | null {
  const cookie = cookieHeader
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${name}=`));

  if (!cookie) return null;

  return decodeURIComponent(
    cookie.slice(name.length + 1),
  );
}

function getSetCookieHeaders(
  response: Response,
): string[] {
  return response.headers.getSetCookie?.() ?? [];
}

function getCookieFromSetCookie(
  setCookies: string[],
  name: string,
): string | null {
  for (const cookie of setCookies) {
    const prefix = `${name}=`;

    if (cookie.startsWith(prefix)) {
      return decodeURIComponent(
        cookie.slice(prefix.length).split(";")[0],
      );
    }
  }

  return null;
}

async function ensureCsrf(
  req: NextRequest,
): Promise<{
  token: string | null;
  cookieHeader: string;
  csrfResponse: Response | null;
}> {
  let cookieHeader =
    req.headers.get("cookie") ?? "";

  // 1. CSRF cookie already exists
  const existingToken = getCookieValue(
    cookieHeader,
    "csrftoken",
  );

  if (existingToken) {
    return {
      token: existingToken,
      cookieHeader,
      csrfResponse: null,
    };
  }

  // 2. Ask Django for a CSRF cookie
  const csrfResponse = await fetch(
    `${backend}/api/auth/csrf/`,
    {
      method: "GET",
      headers: {
        Cookie: cookieHeader,
      },
      cache: "no-store",
    },
  );

  if (!csrfResponse.ok) {
    return {
      token: null,
      cookieHeader,
      csrfResponse,
    };
  }

  // 3. Extract Set-Cookie from Django response
  const setCookies =
    getSetCookieHeaders(csrfResponse);

  const csrfToken = getCookieFromSetCookie(
    setCookies,
    "csrftoken",
  );

  // 4. Add the new CSRF cookie to the request
  // that we're going to send to Django.
  if (csrfToken) {
    cookieHeader = cookieHeader
      ? `${cookieHeader}; csrftoken=${encodeURIComponent(csrfToken)}`
      : `csrftoken=${encodeURIComponent(csrfToken)}`;
  }

  return {
    token: csrfToken,
    cookieHeader,
    csrfResponse,
  };
}

type BackendFetchOptions = Omit<
  RequestInit,
  "body" | "headers"
> & {
  body?: unknown;
  headers?: HeadersInit;
  /** Detail used when the backend fails without a JSON body. */
  fallbackDetail?: string;
  /** Optional upstream timeout in milliseconds. */
  timeoutMs?: number;
};

function isTimeoutError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === "TimeoutError" || error.name === "AbortError")
  );
}

function isNetworkError(error: unknown): boolean {
  if (error instanceof TypeError) return true;
  if (!(error instanceof Error)) return false;
  const code = (error as Error & { code?: unknown }).code;
  return (
    typeof code === "string" &&
    (code.startsWith("ECONN") ||
      code === "ENOTFOUND" ||
      code === "EHOSTUNREACH" ||
      code === "ETIMEDOUT" ||
      code === "UND_ERR_SOCKET")
  );
}

function buildRequestSignal(
  signal: AbortSignal | null | undefined,
  timeoutMs: number | undefined,
): AbortSignal | null | undefined {
  if (
    !timeoutMs ||
    timeoutMs <= 0 ||
    typeof AbortSignal === "undefined" ||
    typeof AbortSignal.timeout !== "function"
  ) {
    return signal;
  }

  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  if (!signal) return timeoutSignal;

  if (typeof AbortSignal.any === "function") {
    return AbortSignal.any([signal, timeoutSignal]);
  }

  return timeoutSignal;
}

export async function backendFetch(
  req: NextRequest,
  path: string,
  options: BackendFetchOptions = {},
): Promise<NextResponse> {
  try {
    const {
      body: inputBody,
      headers: inputHeaders,
      fallbackDetail,
      timeoutMs,
      signal: inputSignal,
      ...requestInit
    } = options;

    const method = (
      requestInit.method ?? "GET"
    ).toString().toUpperCase();

    let cookieHeader =
      req.headers.get("cookie") ?? "";

    let csrfToken: string | null = null;
    let csrfResponse: Response | null = null;

    // ----------------------------------------
    // CSRF
    // ----------------------------------------

    if (MUTATING_METHODS.has(method)) {
      const csrf = await ensureCsrf(req);

      csrfToken = csrf.token;
      cookieHeader = csrf.cookieHeader;
      csrfResponse = csrf.csrfResponse;

      // CSRF endpoint itself failed
      if (!csrfToken) {
        if (csrfResponse) {
          const data = await csrfResponse
            .json()
            .catch(() => null);

          const response = NextResponse.json(
            data ?? {
              detail: apiFallback(req, "csrf"),
            },
            {
              status: csrfResponse.status,
            },
          );

          forwardSetCookie(
            csrfResponse,
            response,
          );

          return response;
        }

        return NextResponse.json(
          {
            detail: apiFallback(req, "csrf"),
          },
          { status: 500 },
        );
      }
    }

    // ----------------------------------------
    // Headers
    // ----------------------------------------

    const headers = new Headers(
      inputHeaders,
    );
    
    headers.set("Referer", referer ?? frontend ?? "");

    if (cookieHeader) {
      headers.set("Cookie", cookieHeader);
    }

    if (csrfToken) {
      headers.set("X-CSRFToken", csrfToken);
    }

    // Only set JSON content type when body exists
    // and caller hasn't already specified it. FormData bodies carry their
    // own boundary, so Content-Type must be left to fetch.
    if (
      inputBody !== undefined &&
      !(inputBody instanceof FormData) &&
      !headers.has("Content-Type")
    ) {
      headers.set(
        "Content-Type",
        "application/json",
      );
    }

    // ----------------------------------------
    // Body
    // ----------------------------------------

    let body: BodyInit | undefined;

    if (inputBody !== undefined) {
      if (
        typeof inputBody === "string" ||
        inputBody instanceof FormData ||
        inputBody instanceof Blob ||
        inputBody instanceof ArrayBuffer
      ) {
        body = inputBody;
      } else {
        body = JSON.stringify(inputBody);
      }
    }

    // ----------------------------------------
    // Backend request
    // ----------------------------------------

    const signal = buildRequestSignal(inputSignal, timeoutMs);

    const response = await fetch(
      `${backend}${path}`,
      {
        ...requestInit,
        method,
        headers,
        body,
        ...(signal ? { signal } : {}),
        cache: "no-store",
      },
    );

    // ----------------------------------------
    // Response
    // ----------------------------------------

    const text = await response.text();

    // Bodyless responses (e.g. the 204 of `DELETE /api/reviews/{id}/`) must be
    // forwarded with their status only — a JSON body is invalid here and would
    // make `NextResponse.json` throw. Error responses without a body keep
    // falling through to the localized `fallbackDetail` below.
    if (response.status === 204 || response.status === 205) {
      const emptyResponse = new NextResponse(null, {
        status: response.status,
      });

      if (csrfResponse) {
        forwardSetCookie(csrfResponse, emptyResponse);
      }
      forwardSetCookie(response, emptyResponse);

      return emptyResponse;
    }

    let data: unknown = null;

    try {
      data = text
        ? JSON.parse(text)
        : null;
    } catch {
      data = text || null;
    }

    const payload =
      data ??
      (!response.ok && fallbackDetail
        ? { detail: fallbackDetail }
        : null);

    const nextResponse = NextResponse.json(
      payload,
      {
        status: response.status,
      },
    );

    // CSRF endpoint may have created csrftoken
    if (csrfResponse) {
      forwardSetCookie(
        csrfResponse,
        nextResponse,
      );
    }

    // Backend itself may set authentication/session cookies
    forwardSetCookie(
      response,
      nextResponse,
    );

    return nextResponse;
  } catch (error) {
    console.error("backendFetch error:", error);

    if (isTimeoutError(error)) {
      return NextResponse.json(
        { detail: apiFallback(req, "timeout") },
        { status: 504 },
      );
    }

    if (isNetworkError(error)) {
      return NextResponse.json(
        { detail: apiFallback(req, "upstream") },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        detail: apiFallback(req, "server"),
      },
      { status: 500 },
    );
  }
}

export type BackendProxyHeaders =
  | {
      ok: true;
      headers: Headers;
      csrfResponse: Response | null;
    }
  | {
      ok: false;
      response: NextResponse;
    };

/**
 * Shared request-header preparation for hand-rolled backend proxies.
 *
 * Enforces the CSRF contract consistently: every non-GET request gets a
 * guaranteed `X-CSRFToken` (initialized/refreshed via `ensureCsrf` when the
 * cookie is missing or stale), the full cookie header, and the `Referer`
 * Django's CSRF checks expect. GET requests only forward cookies and never
 * require a token. When the CSRF token cannot be initialized the returned
 * `response` should be sent as-is.
 */
export async function buildProxyHeaders(
  req: NextRequest,
  extraHeaders?: HeadersInit,
): Promise<BackendProxyHeaders> {
  const headers = new Headers(extraHeaders);
  headers.set("Referer", referer ?? frontend ?? "");

  const method = (req.method ?? "GET").toUpperCase();

  if (!MUTATING_METHODS.has(method)) {
    const cookieHeader = req.headers.get("cookie");

    if (cookieHeader) {
      headers.set("Cookie", cookieHeader);
    }

    return { ok: true, headers, csrfResponse: null };
  }

  const csrf = await ensureCsrf(req);

  if (!csrf.token) {
    if (csrf.csrfResponse) {
      const data = await csrf.csrfResponse
        .json()
        .catch(() => null);

      const response = NextResponse.json(
        data ?? { detail: apiFallback(req, "csrf") },
        { status: csrf.csrfResponse.status },
      );

      forwardSetCookie(csrf.csrfResponse, response);

      return { ok: false, response };
    }

    return {
      ok: false,
      response: NextResponse.json(
        { detail: apiFallback(req, "csrf") },
        { status: 500 },
      ),
    };
  }

  headers.set("Cookie", csrf.cookieHeader);
  headers.set("X-CSRFToken", csrf.token);

  return { ok: true, headers, csrfResponse: csrf.csrfResponse };
}

