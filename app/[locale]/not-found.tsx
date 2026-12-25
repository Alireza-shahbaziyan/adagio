"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/client";

export default function LocaleNotFound() {
  const { t, href } = useI18n();

  return (
    <main id="main-content" className="flex min-h-[70vh] items-center justify-center px-5 py-20">
      <section className="w-full max-w-xl rounded-3xl border border-line bg-card p-8 text-center text-card-foreground md:p-14">
        <p className="text-5xl font-semibold tracking-tight text-ink-secondary">404</p>
        <h1 className="mt-5 font-display text-3xl leading-tight md:text-5xl">
          {t("notFoundTitle")}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-ink-secondary md:text-base">
          {t("notFoundDesc")}
        </p>
        <Link href={href("/")} className="btn-primary mt-8">
          {t("notFoundCta")}
        </Link>
      </section>
    </main>
  );
}
