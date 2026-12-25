import type { Metadata } from "next";

import CartView from "@/components/CartView";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import CartNavigation from "@/components/Navbar/CartNavigation";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);
  return createNoIndexMetadata(`${t("cartTitle")} | ${t("brandName")}`, t("cartMetaDescription"));
}

export default async function CartPage({ params }: PageProps) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);

  return (
    <>
      <Navbar variant="default" />
      <main id="main-content" className="min-h-[70vh] bg-background pb-24 text-ink md:pb-0">
        <div className="page-container pb-2 pt-8 md:pt-12">
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-5xl">
            {t("cartTitle")}
          </h1>
        </div>
        <CartNavigation
          items={[{ label: t("cartReservedOrders"), href: localizedPath(locale, "/orders") }]}
        />
        <CartView />
      </main>
      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
