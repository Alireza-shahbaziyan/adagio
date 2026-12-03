/**
 * Single source of truth for the public site origin and canonical paths.
 *
 * Every canonical URL, sitemap entry, Open Graph URL and JSON-LD `@id` must be
 * built through these helpers so they can never drift apart.
 */

const PRODUCTION_SITE_URL = "https://adagiostyle.ir";

const LOCAL_HOSTNAMES = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
]);

function parseConfiguredSiteUrl(value: string | undefined): URL | null {
  const candidate = value?.trim();
  if (!candidate) return null;

  try {
    const url = new URL(candidate);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    if (
      LOCAL_HOSTNAMES.has(url.hostname) ||
      url.hostname.endsWith(".local")
    ) {
      return null;
    }

    if (url.protocol === "http:") {
      url.protocol = "https:";
    }

    return new URL(url.origin);
  } catch {
    return null;
  }
}

function resolveSiteUrl(): string {
  const configured = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.NEXT_PUBLIC_REFERER,
    process.env.NEXT_PUBLIC_FRONTEND_BASE_URL,
  ];

  for (const value of configured) {
    const parsed = parseConfiguredSiteUrl(value);
    if (parsed) return parsed.origin;
  }

  return PRODUCTION_SITE_URL;
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "ADAGIO";
export const SITE_NAME_FA = "آداجیو";
export const SITE_LOCALE = "fa_IR";
export const SITE_LANGUAGE = "fa-IR";
export const SITE_DESCRIPTION =
  "فروشگاه آداجیو؛ خرید تیشرت‌های موسیقی با طراحی مینیمال و هنری، الهام گرفته از خوانندگان و گروه‌های محبوب. تیشرت‌های باکیفیت با چاپ ماندگار و ارسال سریع.";

export const DEFAULT_OG_IMAGE = "/og";
export const LOGO_PATH = "/assets/adagio.png";

export const SOCIAL_PROFILE_URLS = [
  "https://instagram.com/adagio_style",
  "https://t.me/adagiostyle",
] as const;

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const LOGO_ID = `${SITE_URL}/#logo`;

/** Paths that existed before the storefront moved to clean URLs. */
const LEGACY_PATH_REWRITES: ReadonlyArray<readonly [RegExp, string]> = [
  [/^\/store\/products\/([^/]+)\/?$/, "/products/$1"],
  [/^\/store\/collections\/([^/]+)\/?$/, "/collections/$1"],
  [/^\/store\/categories\/([^/]+)\/?$/, "/categories/$1"],
  [/^\/store\/blog\/?$/, "/blog"],
  [/^\/store\/blog\/(.+?)\/?$/, "/blog/$1"],
  [/^\/products\/?$/, "/store"],
];

function cleanPathname(pathname: string): string {
  let path = pathname.replace(/\/{2,}/g, "/");

  for (const [pattern, replacement] of LEGACY_PATH_REWRITES) {
    if (pattern.test(path)) {
      path = path.replace(pattern, replacement);
      break;
    }
  }

  if (path.length > 1) {
    path = path.replace(/\/+$/, "");
  }

  return path.startsWith("/") ? path : `/${path}`;
}

/**
 * Converts any URL (absolute, relative, legacy `/store/...`, localhost, or
 * staging) into a clean path on the canonical production origin.
 */
export function normalizeCanonicalPath(
  value: string | null | undefined,
  fallback = "/",
): string {
  const candidate = value?.trim();
  if (!candidate) return fallback;

  try {
    return cleanPathname(new URL(candidate, SITE_URL).pathname);
  } catch {
    return fallback;
  }
}

export function canonicalUrl(
  value: string | null | undefined,
  fallback = "/",
): string {
  const path = normalizeCanonicalPath(value, fallback);
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

function encodeSlug(slug: string): string {
  try {
    return encodeURIComponent(decodeURIComponent(slug));
  } catch {
    return encodeURIComponent(slug);
  }
}

export function productPath(slug: string): string {
  return `/products/${encodeSlug(slug)}`;
}

export function collectionPath(slug: string): string {
  return `/collections/${encodeSlug(slug)}`;
}

export function categoryPath(slug: string): string {
  return `/categories/${encodeSlug(slug)}`;
}

export function blogPostPath(slug: string): string {
  return `/blog/${encodeSlug(slug)}`;
}

export const HOME_PATH = "/";
export const STORE_PATH = "/store";
export const COLLECTIONS_PATH = "/store/collections";
export const CATEGORIES_PATH = "/store/categories";
export const BLOG_PATH = "/blog";
export const ABOUT_PATH = "/about";
export const CONTACT_PATH = "/contact-me";
export const ORDER_GUIDE_PATH = "/store/order-guide";
export const TERMS_PATH = "/terms";

/**
 * Turns a backend media path into an absolute HTTPS URL. Localhost/staging
 * media is rejected so it can never leak into structured data or OG tags.
 */
export function absoluteAssetUrl(
  value: string | null | undefined,
): string | null {
  const candidate = value?.trim();
  if (!candidate) return null;

  try {
    const url = new URL(candidate, SITE_URL);

    if (
      LOCAL_HOSTNAMES.has(url.hostname) ||
      url.hostname.endsWith(".local")
    ) {
      return null;
    }

    if (url.protocol === "http:") {
      url.protocol = "https:";
    }

    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
