import { ApiClientError } from "@/lib/api-client";
import type { MessageKey } from "@/lib/i18n/messages";
import type { TranslationVars } from "@/lib/i18n/translate";

type Translate = (key: MessageKey, vars?: TranslationVars) => string;

/** User-facing message for a failed review request. */
export function reviewApiMessage(error: unknown, t: Translate): string {
  return error instanceof Error && error.message
    ? error.message
    : t("reviewsSubmitError");
}

/**
 * Field-level validation errors from the Reviews API, ready to be mapped onto
 * a form (`field` matches the API's field names).
 */
export function reviewApiFieldErrors(
  error: unknown,
): Array<{ field: string; message: string }> {
  if (!(error instanceof ApiClientError)) return [];
  const mapped: Array<{ field: string; message: string }> = [];
  for (const [field, messages] of Object.entries(error.fieldErrors ?? {})) {
    const message = messages[0];
    if (message) mapped.push({ field, message });
  }
  return mapped;
}
