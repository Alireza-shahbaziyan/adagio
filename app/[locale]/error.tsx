"use client";

import { useEffect } from "react";
import { useI18n } from "@/lib/i18n/client";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main-content" className="flex min-h-[70vh] items-center justify-center px-5 py-20">
      <section className="w-full max-w-lg rounded-3xl border border-line bg-card p-8 text-center text-card-foreground md:p-12">
        <h1 className="font-display text-3xl leading-tight md:text-4xl">
          {t("errorTitle")}
        </h1>
        <p className="mt-4 text-sm leading-7 text-ink-secondary md:text-base">
          {t("errorDesc")}
        </p>
        <button type="button" onClick={reset} className="btn-primary mt-8">
          {t("errorRetry")}
        </button>
      </section>
    </main>
  );
}
