import { BRAND } from "@/lib/brand";
import {
  LOCALES,
  LOCALE_CONFIG,
  type Locale,
} from "@/lib/i18n/config";
import { localizedPath, stripLocalePrefix } from "@/lib/i18n/routing";

const PRODUCTION_SITE_URL = BRAND.domain;

const LOCAL_HOSTNAMES = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
]);

const LEGACY_ADAGIO_HOSTNAMES = new Set([
  "adagiostyle.ir",
  "www.adagiostyle.ir",
]);

function parseConfiguredSiteUrl(value: string | undefined): URL | null {
  const candidate = value?.trim();
  if (!candidate) return null;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (LOCAL_HOSTNAMES.has(url.hostname) || url.hostname.endsWith(".local")) {
      return null;
    }
    // Never publish the legacy Adagio origin as a Jolfa canonical URL, even if
    // an old local environment still provides it as NEXT_PUBLIC_REFERER.
    if (LEGACY_ADAGIO_HOSTNAMES.has(url.hostname)) return null;
    if (url.protocol === "http:") url.protocol = "https:";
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
export const SITE_NAME = BRAND.nameEn;
export const SITE_NAME_FA = BRAND.nameFa;
export const SITE_LOCALE = LOCALE_CONFIG.fa.ogLocale;
export const SITE_LANGUAGE = "fa-IR";
export const SITE_DESCRIPTION =
  "Jolfa Coffee — coffee for quiet moments and long conversations.";
export const SITE_INSTAGRAM_URL = BRAND.instagramUrl;
export const SOCIAL_PROFILE_URLS = [BRAND.instagramUrl] as const;

export const DEFAULT_OG_IMAGE = "/og";
export const LOGO_PATH = BRAND.logoPath;

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const LOGO_ID = `${SITE_URL}/#logo`;

/** Paths that existed before the storefront moved to clean canonical URLs. */
const LEGACY_PATH_REWRITES: ReadonlyArray<readonly [RegExp, string]> = [
  [/^\/store\/products\/([^/]+)\/?$/, "/products/$1"],
  [/^\/store\/categories\/([^/]+)\/?$/, "/categories/$1"],
  [/^\/store\/categories\/?$/, "/categories"],
  [/^\/store\/collections\/([^/]+)\/?$/, "/collections/$1"],
  [/^\/store\/collections\/?$/, "/collections"],
  [/^\/store\/blog\/([^/]+)\/?$/, "/blog/$1"],
  [/^\/store\/blog\/?$/, "/blog"],
  [/^\/store\/cart\/?$/, "/cart"],
  [/^\/store\/wishlist\/?$/, "/wishlist"],
  [/^\/store\/orders\/([^/]+)\/result\/?$/, "/orders/$1/result"],
  [/^\/store\/orders\/result\/?$/, "/orders/result"],
  [/^\/store\/orders\/([^/]+)\/?$/, "/orders/$1"],
  [/^\/store\/orders\/?$/, "/orders"],
  [/^\/store\/order-guide\/?$/, "/order-guide"],
  [/^\/store\/?$/, "/products"],
  [/^\/product\/([^/]+)\/?$/, "/products/$1"],
];

function cleanPathname(pathname: string): string {
  let raw = pathname.replace(/\/{2,}/g, "/");

  // Strip any locale prefix so canonical paths are always prefix-free.
  raw = stripLocalePrefix(raw).pathname.split("?")[0];

  for (const [pattern, replacement] of LEGACY_PATH_REWRITES) {
    if (pattern.test(raw)) {
      raw = raw.replace(pattern, replacement);
      break;
    }
  }

  if (raw.length > 1) raw = raw.replace(/\/+$/, "");
  return raw.startsWith("/") ? raw : `/${raw}`;
}

/**
 * Converts any URL (absolute, relative, legacy /store/..., localized or
 * staging) into a clean prefix-free canonical path.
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

/** Absolute Persian (unprefixed) URL for a canonical path. */
export function canonicalUrl(
  value: string | null | undefined,
  fallback = "/",
): string {
  const path = normalizeCanonicalPath(value, fallback);
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

export function localizedUrl(locale: Locale, path: string): string {
  const publicPath = localizedPath(locale, path);
  return publicPath === "/" ? SITE_URL : `${SITE_URL}${publicPath}`;
}

/** Builds hreflang URLs for the provided locales, plus x-default pointing to fa. */
export function buildLanguageAlternates(
  path: string,
  locales: readonly Locale[] = LOCALES,
): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const code of locales) {
    languages[code] = localizedUrl(code, path);
  }
  if (locales.includes("fa")) {
    languages["x-default"] = localizedUrl("fa", path);
  } else if (locales.length === 1) {
    // Content published in only one locale uses that document as x-default.
    languages["x-default"] = localizedUrl(locales[0], path);
  }
  return languages;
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

export function categoryPath(slug: string): string {
  return `/categories/${encodeSlug(slug)}`;
}

export function blogPostPath(slug: string): string {
  return `/blog/${encodeSlug(slug)}`;
}

export const HOME_PATH = "/";
export const PRODUCTS_PATH = "/products";
export const CATEGORIES_PATH = "/categories";
export const BLOG_PATH = "/blog";
export const ABOUT_PATH = "/about";
export const CONTACT_PATH = "/contact-me";
export const ORDER_GUIDE_PATH = "/order-guide";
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
    if (LOCAL_HOSTNAMES.has(url.hostname) || url.hostname.endsWith(".local")) {
      return null;
    }
    if (url.protocol === "http:") url.protocol = "https:";
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
