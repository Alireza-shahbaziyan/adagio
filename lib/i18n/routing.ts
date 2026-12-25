import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_CONFIG,
  isLocale,
  type Locale,
} from "./config";

/** Strips a supported locale prefix from a pathname. `/fa/products` -> `/products`. */
export function stripLocalePrefix(pathname: string): {
  locale: Locale | null;
  pathname: string;
} {
  const [rawPath, rest] = pathname.split("?", 2);
  const normalized = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  const segments = normalized.split("/").filter(Boolean);
  const first = segments[0];

  if (first && isLocale(first)) {
    const stripped = `/${segments.slice(1).join("/")}`;
    const clean = stripped === "/" ? "/" : stripped.replace(/\/+$/, "") || "/";
    return {
      locale: first,
      pathname: rest ? `${clean}?${rest}` : clean,
    };
  }

  const clean = normalized === "/" ? "/" : normalized.replace(/\/+$/, "") || "/";
  return { locale: null, pathname: rest ? `${clean}?${rest}` : clean };
}

/**
 * Builds a public href for a route. Canonical input paths never include a locale prefix.
 * Persian is unprefixed; en/ar/ru are prefixed.
 */
export function localizedPath(locale: Locale, path: string): string {
  const { pathname } = stripLocalePrefix(path);
  const [rawPath, hash] = pathname.split("#", 2);
  const [cleanPath, query] = rawPath.split("?", 2);
  const prefix = LOCALE_CONFIG[locale].urlPrefix;
  const safePath = cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`;
  const withPrefix = prefix ? `${prefix}${safePath === "/" ? "" : safePath}` : safePath;
  const result = withPrefix || "/";
  return `${result}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
}

/** Switches locale while preserving the current path, slug and query string. */
export function switchLocalePath(
  targetLocale: Locale,
  currentPathname: string,
  search = "",
): string {
  const { pathname } = stripLocalePrefix(currentPathname);
  const [cleanPath, existingQuery] = pathname.split("?", 2);
  const query = (existingQuery ?? search.replace(/^\?/, "")).trim();
  const base = localizedPath(targetLocale, cleanPath || "/");
  const [basePath, hash] = base.split("#", 2);
  const qs = query ? `?${query}` : "";
  return `${basePath}${qs}${hash ? `#${hash}` : ""}`;
}

export function isPrefixedLocalePath(pathname: string): boolean {
  const first = pathname.split("/").filter(Boolean)[0];
  return Boolean(first && isLocale(first) && first !== DEFAULT_LOCALE);
}

export const ALL_LOCALE_ALTERNATES: readonly Locale[] = LOCALES;
export const DEFAULT_ALTERNATE: Locale = DEFAULT_LOCALE;
