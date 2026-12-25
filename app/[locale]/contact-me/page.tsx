import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import Footer from "@/components/Footer";
import { InstagramIcon } from "@/components/icons";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import { BRAND } from "@/lib/brand";
import { LOCALES, isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { createSeoMetadata } from "@/lib/seo/metadata";
import { CONTACT_PATH } from "@/lib/seo/site";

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
    title: `${t("contactTitle")} | ${t("brandName")}`,
    description: t("contactMetaDescription"),
    path: CONTACT_PATH,
    locale,
    alternatesLocales: LOCALES,
  });
}

export default async function ContactPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const { t } = getTranslator(locale);

  return (
    <>
      <Navbar variant="default" />
      <main id="main-content" className="min-h-[70vh] bg-background pb-24 text-ink md:pb-0">
        <div className="page-container max-w-3xl py-12 md:py-20">
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-6xl">
            {t("contactTitle")}
          </h1>
          <p className="mt-5 text-base leading-8 text-ink-secondary md:text-lg">
            {t("contactIntro")}
          </p>

          <section className="mt-10 rounded-3xl border border-line-subtle bg-card p-6 text-card-foreground md:p-10">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-action text-action-foreground">
                <InstagramIcon size={22} />
              </span>
              <div>
                <h2 className="font-display text-2xl font-semibold leading-tight text-ink md:text-3xl">
                  {t("contactInstagramTitle")}
                </h2>
                <p className="mt-2 text-sm leading-7 text-ink-secondary md:text-base">
                  {t("contactInstagramDesc")}
                </p>
                <p dir="ltr" className="mt-3 text-sm font-bold text-ink">{BRAND.instagramHandle}</p>
              </div>
            </div>

            <Link
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("instagramLabel")}
              className="btn-primary mt-7"
            >
              {t("contactAction")}
              <ArrowRight size={16} aria-hidden="true" className="rtl:rotate-180" />
            </Link>

            <p className="mt-6 border-t border-line-subtle pt-4 text-xs leading-6 text-ink-secondary">
              {t("contactNoFormNote")}
            </p>
          </section>
        </div>
      </main>
      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
