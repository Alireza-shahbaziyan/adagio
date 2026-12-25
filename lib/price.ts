import type { Locale } from "@/lib/i18n/config";

export type BackendAmount = number | string | null | undefined;

/**
 * Parses a backend-supplied amount without altering its numeric meaning.
 * Returns null for missing, empty, NaN, or non-finite values.
 */
export function parseBackendAmount(value: BackendAmount): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" && value.trim() === "") return null;

  const parsed = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

/**
 * Formats a backend amount as a neutral locale-aware number.
 * The currency code/symbol/scale is not established by the backend contract,
 * so no currency label or symbol is ever appended.
 */
export function formatBackendAmount(value: BackendAmount, locale: Locale): string | null {
  const amount = parseBackendAmount(value);
  if (amount === null) return null;

  try {
    return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : locale, {
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return String(amount);
  }
}

export function hasUsablePrice(value: BackendAmount): boolean {
  return parseBackendAmount(value) !== null;
}
