import { toGregorianIso } from "@/lib/seo/dates";

export function formatDate(date: string | null | undefined) {
  const iso = toGregorianIso(date);
  const parsedDate = iso ? new Date(iso) : null;

  if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
    return "تاریخ نامشخص";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(parsedDate);
}
