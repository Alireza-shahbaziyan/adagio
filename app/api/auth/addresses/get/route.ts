import { NextRequest, NextResponse } from "next/server";
import { apiFallback } from "@/lib/api-fallback";
import { backend, frontend, referer } from "@/utils/getURL";
import { forwardSetCookie } from "@/utils/forwardSetCookie";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const res = await fetch(`${backend}/api/auth/addresses/`, {
      headers: {
        "Content-Type": "application/json",
        Cookie: req.headers.get("cookie") ?? "",
        Referer: referer ?? frontend ?? "",
      },
      cache: "no-store",
    });

    const rawData = await res.json();
    let data: unknown = null;
    try {
      data = rawData;
    } catch {
      if (!res.ok) {
        console.error(
          "addresses GET — non-JSON error body from backend:",
          JSON.stringify(rawData).replace(/<style>[\s\S]*?<\/style>/, "").slice(0, 4000),
        );
      }
    }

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
