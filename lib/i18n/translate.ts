import type { Messages, MessageKey } from "./messages";

export type TranslationVars = Record<string, string | number>;

export function interpolate(template: string, vars?: TranslationVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = vars[key];
    return value === undefined ? match : String(value);
  });
}

export function translate(
  messages: Messages,
  key: MessageKey,
  vars?: TranslationVars,
): string {
  return interpolate(messages[key], vars);
}
