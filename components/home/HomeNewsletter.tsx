"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  EnvelopeSimple,
  InstagramLogo,
} from "@phosphor-icons/react";

import { BRAND } from "@/lib/brand";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type NewsletterStatus = "idle" | "invalid" | "unavailable";

export default function HomeNewsletter() {
  const { t } = useI18n();
  const inputId = useId();
  const statusId = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<NewsletterStatus>("idle");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) {
      setStatus("invalid");
      return;
    }
    setStatus("unavailable");
  }

  return (
    <section className="bg-background pb-16 md:pb-24">
      <div className="page-container">
        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-gradient-to-br from-primary/10 via-surface to-surface-elevated px-5 py-10 text-foreground md:px-12 md:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-16 -top-20 h-56 w-56 rounded-full border-[22px] border-border-strong/40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -start-10 h-48 w-48 rounded-full bg-accent/20 blur-2xl"
          />

          <div className="relative mx-auto max-w-3xl text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface-elevated text-accent">
              <EnvelopeSimple size={23} weight="bold" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-display text-[2rem] font-semibold leading-tight tracking-[-0.01em] text-foreground sm:text-4xl md:text-[2.65rem]">
              {t("whNewsletterTitle")}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-text-secondary md:text-base md:leading-8">
              {t("whNewsletterDescription")}
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mx-auto mt-7 flex max-w-xl flex-col gap-3 sm:flex-row"
            >
              <label htmlFor={inputId} className="sr-only">
                {t("whNewsletterPlaceholder")}
              </label>
              <div className="relative flex-1">
                <EnvelopeSimple
                  size={18}
                  weight="bold"
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
                />
                <input
                  id={inputId}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  dir="ltr"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status !== "idle") setStatus("idle");
                  }}
                  placeholder={t("whNewsletterPlaceholder")}
                  aria-invalid={status === "invalid"}
                  aria-describedby={statusId}
                  className={cn(
                    "h-12 w-full rounded-full border bg-card py-0 pl-11 pr-4 text-sm text-foreground shadow-sm outline-none transition-colors placeholder:text-text-muted",
                    status === "invalid"
                      ? "border-error"
                      : "border-border focus-visible:border-focus-ring",
                  )}
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-action px-6 text-sm font-bold text-action-foreground transition-colors hover:bg-action-hover hover:text-action-hover-foreground focus-visible:outline-focus-ring"
              >
                {t("whNewsletterButton")}
                <ArrowRight
                  size={16}
                  weight="bold"
                  aria-hidden="true"
                  className="rtl:rotate-180"
                />
              </button>
            </form>

            <div
              id={statusId}
              role="status"
              aria-live="polite"
              className="mt-3 min-h-6 text-sm font-semibold leading-7"
            >
              {status === "invalid" ? (
                <span className="text-error">{t("whNewsletterInvalid")}</span>
              ) : status === "unavailable" ? (
                <span className="text-foreground">
                  {t("whNewsletterUnavailable")}{" "}
                  <Link
                    href={BRAND.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-bold text-accent underline decoration-accent underline-offset-4 hover:text-accent-hover"
                    aria-label={t("instagramLabel")}
                  >
                    <InstagramLogo size={16} weight="bold" aria-hidden="true" />
                    {t("whNewsletterFollow")}
                  </Link>
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
