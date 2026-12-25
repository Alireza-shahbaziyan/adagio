import type { Metadata } from "next";
import Link from "next/link";

import Footer from "@/components/Footer";
import { InstagramIcon } from "@/components/icons";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import { BRAND } from "@/lib/brand";
import { LOCALES, isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { createSeoMetadata } from "@/lib/seo/metadata";
import { TERMS_PATH } from "@/lib/seo/site";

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
    title: `${t("termsTitle")} | ${t("brandName")}`,
    description: t("termsMetaDescription"),
    path: TERMS_PATH,
    locale,
    alternatesLocales: LOCALES,
  });
}

export default async function TermsPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const { t } = getTranslator(locale);

  return (
    <>
      <Navbar variant="default" />
      <main id="main-content" className="min-h-[70vh] bg-background pb-24 text-ink md:pb-0">
        <div className="page-container max-w-3xl py-12 md:py-20">
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-6xl">
            {t("termsTitle")}
          </h1>

          <section className="mt-9 rounded-3xl border border-line-subtle bg-card p-6 text-card-foreground md:p-10">
            <h2 className="font-display text-2xl font-semibold leading-tight text-ink md:text-3xl">
              {t("termsPendingTitle")}
            </h2>
            <p className="mt-4 text-sm leading-8 text-ink-secondary md:text-base">
              {t("termsPendingBody")}
            </p>
            <p className="mt-5 border-t border-line-subtle pt-4 text-xs leading-6 text-ink-secondary">
              {t("termsContactNote")}
            </p>
            <Link
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("instagramLabel")}
              className="btn-secondary mt-6"
            >
              <InstagramIcon size={17} />
              <span dir="ltr">{BRAND.instagramHandle}</span>
            </Link>
          </section>
        </div>
      </main>
      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
