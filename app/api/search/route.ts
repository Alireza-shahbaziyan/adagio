import { NextRequest, NextResponse } from "next/server";
import { apiFallback } from "@/lib/api-fallback";

import { isLocale } from "@/lib/i18n/config";
import { getStoreProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Public same-origin search route; forwards to the documented backend products search. */
export async function GET(req: NextRequest) {
  const query = (req.nextUrl.searchParams.get("q") ?? "").trim();
  const langParam = req.nextUrl.searchParams.get("lang") ?? "fa";

  if (!isLocale(langParam)) {
    return NextResponse.json({ detail: apiFallback(req, "invalid") }, { status: 400 });
  }

  if (!query) {
    return NextResponse.json({
      count: 0,
      next: null,
      previous: null,
      results: [],
    });
  }

  try {
    const data = await getStoreProducts({
      locale: langParam,
      search: query.slice(0, 100),
      pageSize: 6,
      page: "1",
    });
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ detail: apiFallback(req, "generic") }, { status: 502 });
  }
}
