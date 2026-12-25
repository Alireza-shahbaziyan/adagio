export const LOCALES = ["fa", "en", "ar", "ru"] as const;

export type Locale = (typeof LOCALES)[number];

export type Direction = "rtl" | "ltr";

export interface LocaleConfig {
  code: Locale;
  nativeLabel: string;
  englishLabel: string;
  direction: Direction;
  urlPrefix: "" | "/en" | "/ar" | "/ru";
  htmlLang: string;
  backendLang: Locale;
  ogLocale: string;
}

export const DEFAULT_LOCALE: Locale = "fa";

export const LOCALE_CONFIG: Record<Locale, LocaleConfig> = {
  fa: {
    code: "fa",
    nativeLabel: "فارسی",
    englishLabel: "Persian",
    direction: "rtl",
    urlPrefix: "",
    htmlLang: "fa",
    backendLang: "fa",
    ogLocale: "fa_IR",
  },
  en: {
    code: "en",
    nativeLabel: "English",
    englishLabel: "English",
    direction: "ltr",
    urlPrefix: "/en",
    htmlLang: "en",
    backendLang: "en",
    ogLocale: "en_US",
  },
  ar: {
    code: "ar",
    nativeLabel: "العربية",
    englishLabel: "Arabic",
    direction: "rtl",
    urlPrefix: "/ar",
    htmlLang: "ar",
    backendLang: "ar",
    ogLocale: "ar_AR",
  },
  ru: {
    code: "ru",
    nativeLabel: "Русский",
    englishLabel: "Russian",
    direction: "ltr",
    urlPrefix: "/ru",
    htmlLang: "ru",
    backendLang: "ru",
    ogLocale: "ru_RU",
  },
};

export const NON_DEFAULT_LOCALES: readonly Locale[] = ["en", "ar", "ru"];

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function getLocaleConfig(locale: Locale): LocaleConfig {
  return LOCALE_CONFIG[locale];
}
