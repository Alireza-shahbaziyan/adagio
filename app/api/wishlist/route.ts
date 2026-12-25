import { NextRequest, NextResponse } from "next/server";
import { apiFallback } from "@/lib/api-fallback";
import { backend, frontend, referer } from "@/utils/getURL";
import { withBackendLang } from "@/lib/backend-lang";
import { forwardSetCookie } from "@/utils/forwardSetCookie";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const res = await fetch(`${backend}${withBackendLang(req, "/api/wishlist/")}`, {
      headers: {
        "Content-Type": "application/json",
        cookie: req.headers.get("cookie") ?? "",
         Referer: referer ?? frontend ?? "",
      },
      cache: "no-store",
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        data ?? { detail: apiFallback(req, "generic") },
        { status: res.status },
      );
    }

    const response = NextResponse.json(data, { status: 200 });
    forwardSetCookie(res, response);

    return response;
  } catch {
    return NextResponse.json(
      { detail: apiFallback(req, "server") },
      { status: 500 },
    );
  }
}
