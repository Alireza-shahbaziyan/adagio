import { NextRequest, NextResponse } from "next/server";

import {
  DEFAULT_LOCALE,
  LOCALE_CONFIG,
  isLocale,
  type Locale,
} from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/routing";

const LOCALE_COOKIE = "jolfa-locale";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const LEGACY_REDIRECTS: ReadonlyArray<readonly [RegExp, string]> = [
  [/^\/store\/products\/([^/]+)\/?$/, "/products/$1"],
  [/^\/product\/([^/]+)\/?$/, "/products/$1"],
  [/^\/store\/categories\/?$/, "/categories"],
  [/^\/store\/categories\/([^/]+)\/?$/, "/categories/$1"],
  [/^\/store\/cart\/?$/, "/cart"],
  [/^\/store\/wishlist\/?$/, "/wishlist"],
  [/^\/store\/orders\/result\/?$/, "/orders/result"],
  [/^\/store\/orders\/([^/]+)\/result\/?$/, "/orders/$1/result"],
  [/^\/store\/orders\/([^/]+)\/?$/, "/orders/$1"],
  [/^\/store\/orders\/?$/, "/orders"],
  [/^\/store\/order-guide\/?$/, "/order-guide"],
  [/^\/store\/?$/, "/products"],
];

function legacyCanonicalPath(pathname: string): string | null {
  for (const [pattern, target] of LEGACY_REDIRECTS) {
    if (pattern.test(pathname)) {
      return pathname.replace(pattern, target);
    }
  }
  return null;
}

function isPaymentResultPath(pathname: string): boolean {
  return /^\/orders\/[^/]+\/result\/?$/.test(pathname) || /^\/orders\/result\/?$/.test(pathname);
}

function setLocaleCookie(response: NextResponse, locale: Locale): NextResponse {
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: COOKIE_MAX_AGE,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}

function redirectTo(
  request: NextRequest,
  pathname: string,
  locale: Locale,
  status: 307 | 308,
): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return setLocaleCookie(NextResponse.redirect(url, status), locale);
}

function isSkippedPath(pathname: string): boolean {
  if (pathname.startsWith("/api/") || pathname === "/api") return true;
  if (pathname.startsWith("/_next/")) return true;
  if (pathname === "/sitemap.xml" || pathname === "/robots.txt") return true;
  if (pathname === "/og" || pathname.startsWith("/og/")) return true;
  if (
    pathname === "/favicon.ico" ||
    pathname === "/icon.svg" ||
    pathname === "/apple-icon.png"
  ) {
    return true;
  }
  if (
    pathname.startsWith("/jolfa-coffe/") ||
    pathname.startsWith("/assets/") ||
    pathname.startsWith("/generated/")
  ) {
    return true;
  }
  const lastSegment = pathname.split("/").pop() ?? "";
  return lastSegment.includes(".");
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (isSkippedPath(pathname)) {
    return NextResponse.next();
  }

  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0];

  // Explicit default-locale prefix is never canonical: /fa/products -> /products.
  if (first === DEFAULT_LOCALE) {
    const restRaw = `/${segments.slice(1).join("/")}`;
    const rest = restRaw === "/" ? "/" : restRaw.replace(/\/+$/, "");
    const legacy = legacyCanonicalPath(rest);
    return redirectTo(request, legacy ?? (rest || "/"), DEFAULT_LOCALE, 308);
  }

  if (first && first !== DEFAULT_LOCALE && isLocale(first)) {
    const locale = first;
    const restRaw = `/${segments.slice(1).join("/")}`;
    const rest = restRaw === "/" ? "/" : restRaw.replace(/\/+$/, "");
    const legacy = legacyCanonicalPath(rest);

    if (legacy) {
      return redirectTo(request, localizedPath(locale, legacy), locale, 308);
    }

    return setLocaleCookie(NextResponse.next(), locale);
  }

  // Legacy unprefixed paths redirect before the default-locale rewrite.
  const legacy = legacyCanonicalPath(pathname);
  if (legacy) {
    return redirectTo(request, legacy, DEFAULT_LOCALE, 308);
  }

  // Payment callbacks always arrive unprefixed. Restore the last non-default
  // locale when available without changing the callback or verification flow.
  if (isPaymentResultPath(pathname)) {
    const saved = request.cookies.get(LOCALE_COOKIE)?.value;
    if (saved && saved !== DEFAULT_LOCALE && isLocale(saved)) {
      const url = request.nextUrl.clone();
      url.pathname = `${LOCALE_CONFIG[saved].urlPrefix}${pathname}`;
      return setLocaleCookie(NextResponse.redirect(url, 307), saved);
    }
  }

  // Unprefixed paths are internally rendered by the Persian ([fa]) tree.
  // Unknown "locale-like" prefixes (e.g. /de/products) also enter this tree,
  // match no route, and therefore resolve to the localized 404 page.
  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname === "/" ? "" : pathname}`;
  if (search) url.search = search;
  return setLocaleCookie(NextResponse.rewrite(url), DEFAULT_LOCALE);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
