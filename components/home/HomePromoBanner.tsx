import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

import { BRAND } from "@/lib/brand";
import type { Locale } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/routing";
import { getTranslator } from "@/lib/i18n/server";

export default function HomePromoBanner({ locale }: { locale: Locale }) {
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);

  return (
    <section className="relative overflow-hidden bg-brand-navy text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -start-20 -top-24 h-72 w-72 rounded-full bg-brand-orange/80 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 end-1/3 h-56 w-56 rounded-full border-[22px] border-brand-orange/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute end-10 top-8 h-3 w-28 rounded-full bg-accent"
      />

      <div className="page-container relative grid items-center gap-8 py-14 md:grid-cols-[1.05fr_0.95fr] md:gap-10 md:py-16 lg:gap-16 lg:py-20">
        <div className="max-w-xl">
          <span
            aria-hidden="true"
            className="mb-5 block h-1 w-12 rounded-full bg-accent"
          />
          <h2 className="font-display text-[2rem] font-semibold leading-tight tracking-[-0.01em] text-brand-platinum sm:text-4xl md:text-[2.75rem]">
            {t("whPromoTitle")}
          </h2>
          <p className="mt-4 max-w-lg text-base leading-8 text-brand-platinum md:text-lg md:leading-9">
            {t("whPromoDescription")}
          </p>
          <Link
            href={href("/contact-me")}
            className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-action px-6 text-sm font-bold text-action-foreground transition-colors hover:bg-action-hover hover:text-action-hover-foreground focus-visible:outline-focus-ring"
          >
            {t("whPromoAction")}
            <ArrowRight
              size={17}
              weight="bold"
              aria-hidden="true"
              className="rtl:rotate-180"
            />
          </Link>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div
            aria-hidden="true"
            className="absolute -inset-3 -rotate-2 rounded-[2rem] border border-brand-orange/30"
          />
          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] border border-white/15 bg-brand-orange-active shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
            <Image
              src={BRAND.heroImagePath}
              alt={t("whPromoImageAlt")}
              fill
              sizes="(max-width: 768px) 100vw, 44vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-brand-orange/45 via-transparent to-brand-orange-light/10"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
