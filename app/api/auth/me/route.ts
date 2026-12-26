import { NextRequest, NextResponse } from "next/server";
import { apiFallback } from "@/lib/api-fallback";
import { backendFetch } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

/** Upper bound for profile/avatar forwarding so a stalled backend cannot hang forever. */
const PROFILE_PATCH_TIMEOUT_MS = 60_000;

export async function GET(req: NextRequest) {
  return backendFetch(req, `/api/auth/me/`, {
    method: "GET",
  });
}

/**
 * Rebuilds the multipart body before forwarding it.
 *
 * The incoming `Request.formData()` wraps the already-parsed parts; creating a
 * fresh FormData lets the runtime serialize a complete multipart body with a
 * new boundary that matches the generated parts. We never copy the incoming
 * `Content-Type` (boundary) or `Content-Length` headers.
 */
function copyMultipartBody(source: FormData): FormData {
  const target = new FormData();

  for (const [name, value] of source.entries()) {
    if (typeof value === "string") {
      target.append(name, value);
      continue;
    }

    // File/Blob values keep their original filename and MIME type.
    target.append(name, value, value.name || "upload");
  }

  return target;
}

export async function PATCH(req: NextRequest) {
  const contentType = req.headers.get("content-type") ?? "";

  // Profile picture uploads arrive as multipart/form-data. Parse and forward
  // the complete body as FormData so the generated boundary matches the body
  // and metadata is preserved.
  if (contentType.toLowerCase().includes("multipart/form-data")) {
    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return NextResponse.json(
        { detail: apiFallback(req, "invalid") },
        { status: 400 },
      );
    }

    return backendFetch(req, "/api/auth/me/", {
      method: "PATCH",
      body: copyMultipartBody(form),
      fallbackDetail: apiFallback(req, "invalid"),
      timeoutMs: PROFILE_PATCH_TIMEOUT_MS,
    });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { detail: apiFallback(req, "invalid") },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { detail: apiFallback(req, "invalid") },
      { status: 400 },
    );
  }

  return backendFetch(req, "/api/auth/me/", {
    method: "PATCH",
    body,
    fallbackDetail: apiFallback(req, "invalid"),
    timeoutMs: PROFILE_PATCH_TIMEOUT_MS,
  });
}
