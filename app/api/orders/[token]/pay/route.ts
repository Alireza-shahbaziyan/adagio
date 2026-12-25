import { NextRequest, NextResponse } from "next/server";
import { apiFallback } from "@/lib/api-fallback";
import { forwardSetCookie } from "@/utils/forwardSetCookie";
import { backend } from "@/utils/getURL";
import { buildProxyHeaders } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  try {
    const { token } = await params;
    const body = await req.json();

    if (
      typeof body !== "object" ||
      body === null ||
      typeof body.gateway_id !== "number" ||
      body.gateway_id <= 0
    ) {
      return NextResponse.json(
        { detail: apiFallback(req, "invalid") },
        { status: 400 },
      );
    }

    const proxy = await buildProxyHeaders(req, {
      "Content-Type": "application/json",
    });

    if (!proxy.ok) return proxy.response;

    const res = await fetch(`${backend}/api/orders/${token}/pay/`, {
      method: "POST",
      headers: proxy.headers,
      body: JSON.stringify({ gateway_id: body.gateway_id }),
      cache: "no-store",
    });

    const data = await res.text();

    let parsed: unknown;
    let isJson = false;

    if (data) {
      try {
        parsed = JSON.parse(data);
        isJson = true;
      } catch {
        // Keep the raw body below if the backend did not return JSON.
      }
    }

    if (!res.ok) {
      if (isJson) {
        return NextResponse.json(parsed, { status: res.status });
      }

      return new NextResponse(data || null, {
        status: res.status,
        headers: {
          "Content-Type":
            res.headers.get("content-type") ?? "text/plain; charset=utf-8",
        },
      });
    }

    const response = isJson
      ? NextResponse.json(parsed, { status: 200 })
      : new NextResponse(data || null, {
          status: 200,
          headers: {
            "Content-Type":
              res.headers.get("content-type") ?? "text/plain; charset=utf-8",
          },
        });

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
