import { toGregorianIso } from "@/lib/seo/dates";
import type { Locale } from "@/lib/i18n/config";
import { formatDateValue } from "@/lib/i18n/format";

export function formatDate(date: string | null | undefined, locale: Locale = "fa") {
  return formatDateValue(
    date,
    locale,
    { year: "numeric", month: "long", day: "numeric" },
    locale === "fa" ? "تاریخ نامشخص" : "Date unavailable",
  );
}

export function toDateTimeAttribute(date: string | null | undefined): string | undefined {
  return toGregorianIso(date) ?? undefined;
}
