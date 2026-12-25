"use client";

import { createContext, useCallback, useContext, useMemo } from "react";

import { LOCALE_CONFIG, type Direction, type Locale } from "./config";
import { formatDateValue, formatNumber } from "./format";
import { localizedPath } from "./routing";
import { translate, type TranslationVars } from "./translate";
import type { MessageKey, Messages } from "./messages";

type DateOptions = Intl.DateTimeFormatOptions;

interface I18nContextValue {
  locale: Locale;
  direction: Direction;
  messages: Messages;
  t: (key: MessageKey, vars?: TranslationVars) => string;
  href: (path: string) => string;
  formatNumber: (value: number) => string;
  formatDate: (value: string | null | undefined, options?: DateOptions) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function LocaleProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: Messages;
  children: React.ReactNode;
}) {
  const t = useCallback(
    (key: MessageKey, vars?: TranslationVars) => translate(messages, key, vars),
    [messages],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      direction: LOCALE_CONFIG[locale].direction,
      messages,
      t,
      href: (path: string) => localizedPath(locale, path),
      formatNumber: (amount: number) => formatNumber(amount, locale),
      formatDate: (date, options) =>
        formatDateValue(date, locale, options, translate(messages, "blogDateUnknown")),
    }),
    [locale, messages, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within LocaleProvider");
  }
  return context;
}
