import {
  ArrowsClockwise,
  Coins,
  SealCheck,
  SquaresFour,
} from "@phosphor-icons/react/dist/ssr";

import type { Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import HomeSectionHeading from "./HomeSectionHeading";

export default function HomeWhyChoose({ locale }: { locale: Locale }) {
  const { t } = getTranslator(locale);

  const benefits = [
    {
      title: t("whWhyPriceTitle"),
      description: t("whWhyPriceDesc"),
      icon: <Coins size={24} weight="fill" aria-hidden="true" />,
      iconClassName: "bg-surface-hover text-foreground",
    },
    {
      title: t("whWhyVarietyTitle"),
      description: t("whWhyVarietyDesc"),
      icon: <SquaresFour size={24} weight="fill" aria-hidden="true" />,
      iconClassName: "bg-accent/15 text-accent",
    },
    {
      title: t("whWhyQualityTitle"),
      description: t("whWhyQualityDesc"),
      icon: <SealCheck size={24} weight="fill" aria-hidden="true" />,
      iconClassName: "bg-primary text-primary-foreground",
    },
    {
      title: t("whWhySupplyTitle"),
      description: t("whWhySupplyDesc"),
      icon: <ArrowsClockwise size={24} weight="bold" aria-hidden="true" />,
      iconClassName: "bg-brand-navy text-brand-orange-light",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-background py-16 md:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-24 top-10 h-72 w-72 rounded-full bg-accent/10 blur-3xl"
      />
      <div className="page-container relative">
        <HomeSectionHeading title={t("whWhyTitle")} centered />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:gap-6">
          {benefits.map((benefit) => (
            <article
              key={benefit.title}
              className="rounded-3xl border border-line-subtle bg-card p-6 text-card-foreground shadow-card transition-[border-color,box-shadow] duration-300 hover:border-line hover:shadow-elevated"
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${benefit.iconClassName}`}
              >
                {benefit.icon}
              </span>
              <h3 className="mt-5 text-base font-bold leading-7 text-card-foreground md:text-[17px]">
                {benefit.title}
              </h3>
              <p className="mt-2 text-sm leading-7 text-ink-secondary">
                {benefit.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
