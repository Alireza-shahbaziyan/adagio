"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";

import { useAppState } from "@/lib/app-state";
import { verifyOtpApi } from "@/services/auth.service";
import { useSendPhone } from "@/hooks/useSendPhone";
import LoadingButton from "@/components/loading/LoadingButton";
import { useI18n } from "@/lib/i18n/client";
import { queryKeys } from "@/lib/queryKeys";
import { ApiClientError } from "@/lib/api-client";

const DIGIT_KEYS = ["d0", "d1", "d2", "d3", "d4"] as const;
type DigitKey = (typeof DIGIT_KEYS)[number];
type OtpFormValues = Record<DigitKey, string>;

const RESEND_SECONDS = 60;

export default function OtpForm({
  phone,
  next,
}: {
  phone: string;
  next?: string | null;
}) {
  const { t, href, formatNumber } = useI18n();
  const { sendPhoneAsync } = useSendPhone();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useAppState();
  const boxRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const submittedCode = useRef<string | null>(null);

  const { register, handleSubmit, setValue, watch, reset } = useForm<OtpFormValues>({
    defaultValues: { d0: "", d1: "", d2: "", d3: "", d4: "" },
  });
  const values = watch();
  const code = DIGIT_KEYS.map((key) => values[key]).join("");

  const verifyOtp = useMutation({
    mutationFn: verifyOtpApi,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.checkAuth }),
        queryClient.invalidateQueries({ queryKey: queryKeys.cart }),
        queryClient.invalidateQueries({ queryKey: queryKeys.addresses }),
        queryClient.invalidateQueries({ queryKey: queryKeys.wishlist }),
        queryClient.invalidateQueries({ queryKey: queryKeys.bootstrap }),
      ]);
      showToast(t("loginWelcomeToast"));
      router.replace(next ?? href("/"));
    },
    onError: () => {
      reset();
      submittedCode.current = null;
      boxRefs.current[0]?.focus();
    },
  });

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const onSubmit = handleSubmit((data) => {
    const fullCode = DIGIT_KEYS.map((key) => data[key]).join("");
    if (fullCode.length < 5 || submittedCode.current === fullCode) return;
    submittedCode.current = fullCode;
    verifyOtp.mutate({ phone, code: fullCode });
  });

  useEffect(() => {
    if (code.length === 5) onSubmit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const focusBox = (index: number) => boxRefs.current[index]?.focus();

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 5);
    if (!digits) return;
    event.preventDefault();
    digits.split("").forEach((digit, index) => setValue(DIGIT_KEYS[index], digit));
    focusBox(Math.min(digits.length, 5) - 1);
  };

  async function handleResend() {
    if (secondsLeft > 0) return;
    try {
      await sendPhoneAsync({ phone, next });
      showToast(t("loginOtpResendToast"));
      setSecondsLeft(RESEND_SECONDS);
    } catch {
      showToast(t("loginOtpResendError"));
      setSecondsLeft(RESEND_SECONDS);
    }
  }

  const errorMessage =
    verifyOtp.error instanceof ApiClientError && verifyOtp.error.message
      ? verifyOtp.error.message
      : t("loginOtpInvalid");

  return (
    <>
      <Link
        href={href(next ? `/login?next=${encodeURIComponent(next)}` : "/login")}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-secondary transition-colors hover:text-link"
      >
        <ChevronRight size={15} aria-hidden="true" className="rotate-180 rtl:rotate-0" />
        {t("loginEditPhone")}
      </Link>

      <div className="mb-8 text-center">
        <p className="mb-3 text-xs font-medium text-ink-secondary">
          {t("loginStep", { current: formatNumber(2), total: formatNumber(2) })}
        </p>
        <h1 className="font-display text-3xl font-semibold leading-tight text-ink md:text-4xl">
          {t("loginOtpTitle")}
        </h1>
        <p className="mt-3 text-sm leading-7 text-ink-secondary">
          {t("loginOtpSubtitle", { phone })}
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate>
        <div dir="ltr" className="mb-5 flex justify-center gap-3">
          {DIGIT_KEYS.map((key, index) => {
            const field = register(key, { required: true, pattern: /^[0-9]$/ });
            return (
              <input
                key={key}
                {...field}
                ref={(element) => {
                  field.ref(element);
                  boxRefs.current[index] = element;
                }}
                type="tel"
                inputMode="numeric"
                maxLength={1}
                autoFocus={index === 0}
                aria-label={t("loginDigitAria", { index: index + 1 })}
                onChange={(event) => {
                  field.onChange(event);
                  if (event.target.value && index < 4) focusBox(index + 1);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Backspace" && !values[key] && index > 0) focusBox(index - 1);
                }}
                onPaste={handlePaste}
                className="h-14 w-12 rounded-xl border border-line bg-card text-center text-xl font-bold text-ink md:h-16 md:w-14"
              />
            );
          })}
        </div>

        {verifyOtp.isError && (
          <p className="feedback-error mb-5 rounded-xl px-4 py-3 text-center text-xs leading-6" role="alert">
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={code.length < 5 || verifyOtp.isPending}
          className="btn-primary mb-6 w-full py-3.5"
        >
          {verifyOtp.isPending ? (
            <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            t("loginOtpVerify")
          )}
        </button>
      </form>

      <p className="text-center text-sm text-ink-secondary">
        {secondsLeft > 0 ? (
          <span dir="ltr" className="inline-block">
            {t("loginOtpResendIn", { seconds: formatNumber(secondsLeft) })}
          </span>
        ) : (
          <LoadingButton
            type="button"
            onClickAsync={handleResend}
            className="font-medium text-link underline underline-offset-4"
          >
            {t("loginOtpResend")}
          </LoadingButton>
        )}
      </p>
    </>
  );
}
