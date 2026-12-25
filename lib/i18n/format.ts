import { toGregorianIso } from "@/lib/seo/dates";
import type { Locale } from "./config";

export function formatNumber(value: number, locale: Locale): string {
  try {
    return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : locale).format(value);
  } catch {
    return String(value);
  }
}

export function formatDateValue(
  value: string | null | undefined,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  },
  fallback = "",
): string {
  const iso = toGregorianIso(value);
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return fallback;

  try {
    return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : locale, options).format(date);
  } catch {
    return fallback;
  }
}
