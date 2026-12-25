
import type { ApiError } from "@/types/checkout";

export class ApiClientError extends Error {
  status: number;
  code?: string;
  fieldErrors?: Record<string, string[]>;

  constructor(err: ApiError) {
    super(err.message);
    this.name = "ApiClientError";
    this.status = err.status;
    this.code = err.code;
    this.fieldErrors = err.fieldErrors;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function messageFromDetail(value: unknown): string | null {
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }

  // DRF can return `detail` as a list of validation messages.
  if (Array.isArray(value)) {
    const messages = value.filter(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0,
    );

    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  return null;
}

export function clientFallbackMessage(): string {
  const lang =
    typeof document !== "undefined" ? document.documentElement.lang : "fa";
  switch (lang) {
    case "en":
      return "Request failed";
    case "ar":
      return "فشل الطلب";
    case "ru":
      return "Запрос не выполнен";
    default:
      return "درخواست ناموفق بود";
  }
}

function normalizeError(status: number, data: unknown): ApiError {
  if (isRecord(data)) {
    const code =
      typeof data.code === "string" ? data.code : undefined;

    const fieldErrors: Record<string, string[]> = {};

    if (isRecord(data.errors)) {
      for (const [key, val] of Object.entries(data.errors)) {
        if (Array.isArray(val)) {
          fieldErrors[key] = val.map(String);
        } else if (typeof val === "string") {
          fieldErrors[key] = [val];
        }
      }
    }

    // DRF validation errors commonly arrive as top-level field keys
    // (`{ full_name: ["..."], avatar: ["..."] }`) rather than inside
    // `errors`. Collect those too so forms can show the backend messages.
    const RESERVED_KEYS = new Set(["detail", "message", "code", "errors"]);
    for (const [key, val] of Object.entries(data)) {
      if (RESERVED_KEYS.has(key) || fieldErrors[key]) continue;

      if (Array.isArray(val)) {
        fieldErrors[key] = val.map(String);
      } else if (typeof val === "string") {
        fieldErrors[key] = [val];
      }
    }

    // Keep the backend's own message whenever it exists. If the error only
    // contains field errors (`{ gateway_id: ["..."] }`), surface that first
    // message instead of replacing it with a generic one.
    const message =
      messageFromDetail(data.detail) ??
      (typeof data.message === "string" && data.message.trim().length > 0
        ? data.message
        : null) ??
      Object.values(fieldErrors)
        .flat()
        .find((item) => item.trim().length > 0) ??
      clientFallbackMessage();

    return {
      status,
      message,
      code,
      fieldErrors,
    };
  }

  return {
    status,
    message: clientFallbackMessage(),
  };
}

function getCsrfTokenFromCookie(): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const match = document.cookie.match(
    /(?:^|;\s*)csrftoken=([^;]+)/,
  );

  return match ? decodeURIComponent(match[1]) : null;
}

let pendingCsrfRequest: Promise<string | null> | null = null;

async function ensureCsrfToken(): Promise<string | null> {
  // 1. Use the existing CSRF token if present.
  const existingToken = getCsrfTokenFromCookie();

  if (existingToken) {
    return existingToken;
  }

  // 2. Deduplicate concurrent CSRF initialization requests.
  if (pendingCsrfRequest) {
    return pendingCsrfRequest;
  }

  pendingCsrfRequest = (async () => {
    try {
      const res = await fetch("/api/auth/csrf/", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      if (!res.ok) {
        return null;
      }

      // The route handler forwards Set-Cookie to the browser.
      return getCsrfTokenFromCookie();
    } catch {
      return null;
    } finally {
      pendingCsrfRequest = null;
    }
  })();

  return pendingCsrfRequest;
}

const MUTATING_METHODS = new Set([
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
]);

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const method = (init?.method ?? "GET").toUpperCase();

  const needsCsrf = MUTATING_METHODS.has(method);

  const headers = new Headers(init?.headers);

  // Only set a JSON content type when the caller has not supplied one.
  // FormData bodies carry their own multipart boundary.
  const isFormData =
    typeof FormData !== "undefined" && init?.body instanceof FormData;
  if (!headers.has("Content-Type") && !isFormData) {
    headers.set("Content-Type", "application/json");
  }

  if (needsCsrf) {
    const csrfToken = await ensureCsrfToken();

    if (csrfToken) {
      headers.set("X-CSRFToken", csrfToken);
    }
  }

  const res = await fetch(path, {
    ...init,
    method,
    credentials: "include",
    headers,
  });

  const text = await res.text();

  let data: unknown = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    throw new ApiClientError(
      normalizeError(res.status, data),
    );
  }

  return data as T;
}

