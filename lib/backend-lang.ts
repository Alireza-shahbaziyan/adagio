import type { NextRequest } from "next/server";

import { isLocale } from "@/lib/i18n/config";

/**
 * Forwards only the documented `lang` query parameter to backend endpoints
 * that explicitly support it. Any other query parameters are ignored.
 */
export function withBackendLang(req: NextRequest, path: string): string {
  const lang = req.nextUrl.searchParams.get("lang");
  if (lang && isLocale(lang)) {
    const separator = path.includes("?") ? "&" : "?";
    return `${path}${separator}lang=${lang}`;
  }
  return path;
}
