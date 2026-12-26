import type { NextRequest } from "next/server";

import { isLocale, type Locale } from "@/lib/i18n/config";

type FallbackKind =
  | "generic"
  | "invalid"
  | "csrf"
  | "server"
  | "timeout"
  | "upstream";

const FALLBACKS: Record<FallbackKind, Record<Locale, string>> = {
  generic: {
    fa: "درخواست ناموفق بود.",
    en: "The request failed.",
    ar: "فشل الطلب.",
    ru: "Запрос не выполнен.",
  },
  invalid: {
    fa: "اطلاعات واردشده معتبر نیست.",
    en: "The submitted information is not valid.",
    ar: "المعلومات المرسلة غير صالحة.",
    ru: "Отправленные данные недействительны.",
  },
  csrf: {
    fa: "راه‌اندازی نشست امن ناموفق بود.",
    en: "Could not initialize a secure session.",
    ar: "تعذّر تهيئة جلسة آمنة.",
    ru: "Не удалось инициализировать защищённую сессию.",
  },
  server: {
    fa: "سرور با خطا مواجه شد.",
    en: "The server encountered an error.",
    ar: "حدث خطأ في الخادم.",
    ru: "На сервере произошла ошибка.",
  },
  timeout: {
    fa: "مهلت ارتباط با سرور به پایان رسید.",
    en: "The server took too long to respond.",
    ar: "انتهت مهلة انتظار الخادم.",
    ru: "Истекло время ожидания ответа сервера.",
  },
  upstream: {
    fa: "ارتباط با سرور برقرار نشد.",
    en: "Could not reach the server.",
    ar: "تعذّر الاتصال بالخادم.",
    ru: "Не удалось подключиться к серверу.",
  },
};

/**
 * Localized fallback message for BFF route handlers. Used only when the
 * backend could not be reached or returned no JSON body; backend-authored
 * `detail` messages are always passed through unchanged.
 */
export function apiFallback(req: NextRequest, kind: FallbackKind = "generic"): string {
  const cookieLocale = req.cookies.get("jolfa-locale")?.value;
  const locale: Locale = isLocale(cookieLocale) ? cookieLocale : "fa";
  return FALLBACKS[kind][locale];
}
