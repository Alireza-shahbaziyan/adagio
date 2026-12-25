import type { Metadata } from "next";

import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { createNoIndexMetadata } from "@/lib/seo/metadata";
import OrderResultClient from "./OrderResultClient";

interface PageProps {
  params: Promise<{ locale: string; token: string }>;
  searchParams: Promise<{ status?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);
  return createNoIndexMetadata(`${t("ordersTitle")} | ${t("brandName")}`);
}

export default async function PaymentResultPage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const { status } = await searchParams;
  const initialStatus: "success" | "failed" = status === "success" ? "success" : "failed";

  return (
    <>
      <Navbar variant="default" />
      <main id="main-content" className="min-h-[70vh] bg-background pb-24 text-ink md:pb-0">
        <OrderResultClient token={token} initialStatus={initialStatus} />
      </main>
      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
