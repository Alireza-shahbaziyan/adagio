import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import Footer from "@/components/Footer";
import MobileNavBottom from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import { LOCALES, isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";
import { createSeoMetadata } from "@/lib/seo/metadata";
import { ORDER_GUIDE_PATH } from "@/lib/seo/site";

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function resolveLocale(params: PageProps["params"]): Promise<Locale> {
  const { locale } = await params;
  return isLocale(locale) ? locale : "fa";
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { t } = getTranslator(locale);
  return createSeoMetadata({
    title: `${t("orderGuideTitle")} | ${t("brandName")}`,
    description: t("orderGuideMetaDescription"),
    path: ORDER_GUIDE_PATH,
    locale,
    alternatesLocales: LOCALES,
  });
}

export default async function OrderGuidePage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);

  const steps = [
    { title: t("orderGuideStep1Title"), description: t("orderGuideStep1Desc") },
    { title: t("orderGuideStep2Title"), description: t("orderGuideStep2Desc") },
    { title: t("orderGuideStep3Title"), description: t("orderGuideStep3Desc") },
    { title: t("orderGuideStep4Title"), description: t("orderGuideStep4Desc") },
    { title: t("orderGuideStep5Title"), description: t("orderGuideStep5Desc") },
    { title: t("orderGuideStep6Title"), description: t("orderGuideStep6Desc") },
  ];

  return (
    <>
      <Navbar variant="default" />
      <main id="main-content" className="min-h-[70vh] bg-background pb-24 text-ink md:pb-0">
        <div className="page-container max-w-4xl py-12 md:py-20">
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-6xl">
            {t("orderGuideTitle")}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-ink-secondary md:text-lg">
            {t("orderGuideIntro")}
          </p>

          <section className="mt-10">
            <h2 className="mb-6 font-display text-2xl font-semibold leading-tight text-ink md:text-3xl">
              {t("orderGuideStepsTitle")}
            </h2>
            <ol className="space-y-4">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-4 rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-6">
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-action text-sm font-bold text-action-foreground">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-card-foreground md:text-lg">{step.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-ink-secondary md:text-base">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="feedback-info mt-10 rounded-2xl p-6 md:p-8">
            <h2 className="font-display text-xl font-semibold leading-tight md:text-2xl">
              {t("orderGuideNoticeTitle")}
            </h2>
            <p className="mt-3 text-sm leading-7 md:text-base">{t("orderGuideNoticeBody")}</p>
          </section>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={href("/products")} className="btn-primary">
              {t("heroPrimaryCta")}
              <ArrowRight size={16} aria-hidden="true" className="rtl:rotate-180" />
            </Link>
            <Link href={href("/contact-me")} className="btn-secondary">
              {t("contact")}
            </Link>
          </div>
        </div>
      </main>
      <Footer mobileBottomPad />
      <MobileNavBottom />
    </>
  );
}
