"use client";

import { useForm } from "react-hook-form";

import { IRAN_PHONE_PATTERN } from "@/lib/auth";
import { useI18n } from "@/lib/i18n/client";
import { useSendPhone } from "@/hooks/useSendPhone";

type PhoneFormValues = {
  phone: string;
};

export default function LoginForm({ next }: { next?: string | null }) {
  const { t } = useI18n();
  const { sendPhone, isPending, error } = useSendPhone();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PhoneFormValues>({
    defaultValues: { phone: "" },
  });

  const onSubmit = handleSubmit(({ phone }) => {
    sendPhone({ phone, next });
  });

  return (
    <div className="relative">
      {isPending && (
        <div className="absolute inset-0 z-50 flex items-center justify-center rounded-2xl bg-[var(--scrim)] backdrop-blur-sm">
          <div className="rounded-2xl border border-line bg-popover px-6 py-5 text-center text-popover-foreground shadow-elevated">
            <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-line border-t-transparent" />
            <p className="text-sm">{t("loginSending")}</p>
          </div>
        </div>
      )}

      <div className="mb-8 text-center">
        <p className="mb-3 text-xs font-medium text-ink-secondary">{t("loginEyebrow")}</p>
        <h1 className="font-display text-3xl font-semibold leading-tight text-ink md:text-4xl">
          {t("loginTitle")}
        </h1>
        <p className="mt-3 text-sm leading-7 text-ink-secondary">{t("loginSubtitle")}</p>
      </div>

      <form onSubmit={onSubmit} className="relative" noValidate>
        <div className="mb-6">
          <label htmlFor="login-phone" className="mb-2 block text-sm font-bold text-ink">
            {t("loginPhoneLabel")}
          </label>
          <input
            id="login-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={11}
            dir="ltr"
            placeholder={t("loginPhonePlaceholder")}
            aria-invalid={Boolean(errors.phone)}
            className="field-input text-start tracking-wide"
            {...register("phone", {
              required: true,
              pattern: IRAN_PHONE_PATTERN,
            })}
          />
          {errors.phone && (
            <p className="mt-2 text-xs text-danger" role="alert">
              {t("loginPhoneError")}
            </p>
          )}
        </div>

        {error && (
          <p className="feedback-error mb-4 rounded-xl px-4 py-3 text-xs leading-6" role="alert">
            {error instanceof Error && error.message ? error.message : t("loginGenericError")}
          </p>
        )}

        <button type="submit" disabled={isPending} className="btn-primary mb-5 w-full py-3.5">
          {isPending ? t("loginSubmitting") : t("loginSubmit")}
        </button>
      </form>

      <p className="text-center text-xs leading-6 text-ink-secondary">{t("loginTermsNote")}</p>
    </div>
  );
}
