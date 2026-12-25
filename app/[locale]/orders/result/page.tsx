import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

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
  return createNoIndexMetadata(`${t("paymentErrorTitle")} | ${t("brandName")}`);
}

export default async function PaymentErrorPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);

  return (
    <>
      <Navbar variant="default" />
      <main id="main-content" className="flex min-h-[70vh] items-center justify-center bg-background px-5 py-16 text-ink">
        <section className="w-full max-w-xl rounded-2xl border border-line-subtle bg-card p-8 text-center text-card-foreground">
          <div className="feedback-warning mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full">
            <AlertTriangle size={28} aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink">
            {t("paymentErrorTitle")}
          </h1>
          <p className="mt-3 text-sm leading-7 text-ink-secondary">{t("paymentErrorDesc")}</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={href("/orders")} className="btn-primary">{t("paymentErrorGoOrders")}</Link>
            <Link href={href("/products")} className="btn-secondary">{t("paymentErrorGoShop")}</Link>
          </div>
        </section>
      </main>
      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
