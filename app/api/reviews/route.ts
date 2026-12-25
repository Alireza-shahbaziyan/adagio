import { NextRequest } from "next/server";

import { apiFallback } from "@/lib/api-fallback";
import { backendFetch } from "@/lib/backend-client";
import { withBackendLang } from "@/lib/backend-lang";

export const dynamic = "force-dynamic";

/**
 * Builds the backend reviews path, forwarding the documented `page`,
 * `product`, `post`, `user` and `lang` query parameters.
 */
function reviewsPath(req: NextRequest): string {
  const params = new URLSearchParams();
  const source = req.nextUrl.searchParams;

  const page = source.get("page");
  if (page && Number(page) > 0) {
    params.set("page", String(Math.floor(Number(page))));
  }
  for (const key of ["product", "post"] as const) {
    const value = source.get(key);
    if (value) params.set(key, value);
  }
  const user = source.get("user");
  if (user && Number(user) > 0) {
    params.set("user", String(Math.floor(Number(user))));
  }

  const query = params.toString();
  return withBackendLang(req, `/api/reviews/${query ? `?${query}` : ""}`);
}

export async function GET(req: NextRequest) {
  return backendFetch(req, reviewsPath(req), {
    method: "GET",
    fallbackDetail: apiFallback(req, "generic"),
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  return backendFetch(req, reviewsPath(req), {
    method: "POST",
    body,
    fallbackDetail: apiFallback(req, "invalid"),
  });
}
