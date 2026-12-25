
import { NextRequest, NextResponse } from "next/server";
import { apiFallback } from "@/lib/api-fallback";
import { backendFetch } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return backendFetch(
      req,
      `/api/auth/me/`,
      {
        method: "GET",
      },
    );
}

export async function PATCH(req: NextRequest) {
  const contentType = req.headers.get("content-type") ?? "";

  // Profile picture uploads arrive as multipart/form-data and must keep
  // their own boundary; JSON payloads stay JSON.
  if (contentType.toLowerCase().includes("multipart/form-data")) {
    const form = await req.formData().catch(() => null);
    if (!form) {
      return NextResponse.json(
        { detail: apiFallback(req, "invalid") },
        { status: 400 },
      );
    }
    return backendFetch(req, "/api/auth/me/", {
      method: "PATCH",
      body: form,
      fallbackDetail: apiFallback(req, "invalid"),
    });
  }

  const body = await req.json().catch(() => null);

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { detail: apiFallback(req, "invalid") },
      { status: 400 },
    );
  }

  return backendFetch(req, "/api/auth/me/", {
    method: "PATCH",
    body,
  });
}
