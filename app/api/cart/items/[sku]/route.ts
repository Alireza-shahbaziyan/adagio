import { NextRequest, NextResponse } from "next/server";
import { apiFallback } from "@/lib/api-fallback";
import { backend } from "@/utils/getURL";
import { withBackendLang } from "@/lib/backend-lang";
import { buildProxyHeaders } from "@/lib/backend-client";
import { forwardSetCookie } from "@/utils/forwardSetCookie";

export const dynamic = "force-dynamic";

async function proxyCartItemRequest(
  req: NextRequest,
  sku: string,
  method: "PATCH" | "DELETE",
) {
  try {
    const body = method === "PATCH" ? await req.text() : undefined;
    const proxy = await buildProxyHeaders(req, {
      "Content-Type": "application/json",
    });

    if (!proxy.ok) return proxy.response;

    const res = await fetch(`${backend}${withBackendLang(req, `/api/cart/items/${sku}/`)}`, {
      method,
      headers: proxy.headers,
      body,
      cache: "no-store",
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      return NextResponse.json(
        data ?? { detail: apiFallback(req, "generic") },
        { status: res.status },
      );
    }

    const response = NextResponse.json(data, { status: 200 });
    if (proxy.csrfResponse) forwardSetCookie(proxy.csrfResponse, response);
    forwardSetCookie(res, response);
    return response;
  } catch {
    return NextResponse.json(
      { detail: apiFallback(req, "server") },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ sku: string }> },
) {
  const { sku } = await params;
  return proxyCartItemRequest(req, sku, "PATCH");
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ sku: string }> },
) {
  const { sku } = await params;
  return proxyCartItemRequest(req, sku, "DELETE");
}
