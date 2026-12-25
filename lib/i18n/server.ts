import type { Locale } from "./config";
import { getMessages } from "./messages";
import { translate, type TranslationVars } from "./translate";

export function getTranslator(locale: Locale) {
  const messages = getMessages(locale);
  return {
    locale,
    messages,
    t: (key: keyof typeof messages, vars?: TranslationVars) =>
      translate(messages, key, vars),
  };
}
