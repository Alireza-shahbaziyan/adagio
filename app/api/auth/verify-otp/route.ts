import { backend } from "@/utils/getURL";
import { apiFallback } from "@/lib/api-fallback";
import { buildProxyHeaders } from "@/lib/backend-client";
import { forwardSetCookie } from "@/utils/forwardSetCookie";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { phone, code } = await req.json();
    const formattedPhone = phone.replace(/^0/, "");

    const proxy = await buildProxyHeaders(req, {
      "Content-Type": "application/json",
    });

    if (!proxy.ok) return proxy.response;

    const res = await fetch(`${backend}/api/auth/verify/`, {
      method: "POST",
      headers: proxy.headers,
      body: JSON.stringify({ phone: formattedPhone, code }),
      cache: "no-store",
    });

    const rawText = await res.text();
    let data: unknown;
    try {
      data = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { detail: apiFallback(req, "server") },
        { status: 502 },
      );
    }

    if (!res.ok) {
      return NextResponse.json(data, {
        status: res.status,
      });
    }

    const response = NextResponse.json(data, {
      status: 200,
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
