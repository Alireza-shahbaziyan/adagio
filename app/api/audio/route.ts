import { NextRequest, NextResponse } from "next/server";
import { apiFallback } from "@/lib/api-fallback";

function allowedBackendOrigin(): string | null {
  const raw = process.env.NEXT_PUBLIC_BACKEND_BASE_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const src = req.nextUrl.searchParams.get("src");
  if (!src) {
    return NextResponse.json({ detail: apiFallback(req, "generic") }, { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(src);
  } catch {
    return NextResponse.json({ detail: apiFallback(req, "generic") }, { status: 400 });
  }

  const allowedOrigin = allowedBackendOrigin();
  if (!allowedOrigin || target.origin !== allowedOrigin) {
    return NextResponse.json({ detail: apiFallback(req, "generic") }, { status: 400 });
  }

  const range = req.headers.get("range");

  // Proxy the request server-side so the browser fetches audio same-origin,
  // avoiding CORS restrictions on the backend media host and supporting Range.
  const upstream = await fetch(target.toString(), {
    headers: range ? { range } : undefined,
    cache: "no-store",
  });

  if (!upstream.ok && upstream.status !== 206) {
    return NextResponse.json(
      { detail: apiFallback(req, "generic") },
      { status: upstream.status },
    );
  }

  const headers = new Headers();
  for (const header of ["content-type", "content-length", "content-range", "accept-ranges"]) {
    const value = upstream.headers.get(header);
    if (value) headers.set(header, value);
  }
  if (!headers.has("accept-ranges")) headers.set("accept-ranges", "bytes");
  headers.set("cache-control", "public, max-age=3600");

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers,
  });
}
