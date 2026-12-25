import { NextRequest } from "next/server";

import { apiFallback } from "@/lib/api-fallback";
import { backendFetch } from "@/lib/backend-client";
import { withBackendLang } from "@/lib/backend-lang";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

function reviewPath(req: NextRequest, id: string): string {
  return withBackendLang(req, `/api/reviews/${encodeURIComponent(id)}/`);
}

export async function GET(req: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  return backendFetch(req, reviewPath(req, id), {
    method: "GET",
    fallbackDetail: apiFallback(req, "generic"),
  });
}

export async function PUT(req: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const body = await req.json();

  return backendFetch(req, reviewPath(req, id), {
    method: "PUT",
    body,
    fallbackDetail: apiFallback(req, "invalid"),
  });
}

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const body = await req.json();

  return backendFetch(req, reviewPath(req, id), {
    method: "PATCH",
    body,
    fallbackDetail: apiFallback(req, "invalid"),
  });
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  return backendFetch(req, reviewPath(req, id), {
    method: "DELETE",
    fallbackDetail: apiFallback(req, "generic"),
  });
}
