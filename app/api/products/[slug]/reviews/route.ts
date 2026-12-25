import { NextRequest } from "next/server";

import { apiFallback } from "@/lib/api-fallback";
import { backendFetch } from "@/lib/backend-client";
import { withBackendLang } from "@/lib/backend-lang";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string }> };

/**
 * Forwards the documented `page`/`page_size` parameters plus `lang` so the
 * review listing is resolved in the language the user selected.
 */
function reviewsPath(req: NextRequest, slug: string): string {
  const params = new URLSearchParams();
  const page = req.nextUrl.searchParams.get("page");
  const pageSize = req.nextUrl.searchParams.get("page_size");
  if (page && Number(page) > 0) {
    params.set("page", String(Math.floor(Number(page))));
  }
  if (pageSize && Number(pageSize) > 0) {
    params.set("page_size", String(Math.floor(Number(pageSize))));
  }
  const query = params.toString();
  return withBackendLang(
    req,
    `/api/products/${encodeURIComponent(slug)}/reviews/${query ? `?${query}` : ""}`,
  );
}

export async function GET(req: NextRequest, { params }: RouteContext) {
  const { slug } = await params;
  return backendFetch(req, reviewsPath(req, slug), {
    method: "GET",
    fallbackDetail: apiFallback(req, "generic"),
  });
}
