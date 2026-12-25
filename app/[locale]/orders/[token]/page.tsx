import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";

import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import OrderCheckout from "@/components/Orders/OrderCheckout";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";
import { createNoIndexMetadata } from "@/lib/seo/metadata";
import type { Order } from "@/types/checkout";
import { frontend } from "@/utils/getURL";

interface PageProps {
  params: Promise<{ locale: string; token: string }>;
}

async function resolve(params: PageProps["params"]): Promise<{ locale: Locale; token: string }> {
  const { locale, token } = await params;
  return { locale: isLocale(locale) ? locale : "fa", token };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await resolve(params);
  const { t } = getTranslator(locale);
  return createNoIndexMetadata(`${t("ordersTitle")} | ${t("brandName")}`);
}

async function getOrder(token: string): Promise<Order | null> {
  if (!frontend) return null;
  try {
    const cookieStore = await cookies();
    const res = await fetch(`${frontend}/api/orders/${token}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Cookie: cookieStore.toString(),
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as Order;
  } catch {
    return null;
  }
}

export default async function OrderDetailPage({ params }: PageProps) {
  const { locale, token } = await resolve(params);
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);
  const order = await getOrder(token);

  if (!order) {
    return (
      <>
        <Navbar variant="default" />
        <main id="main-content" className="flex min-h-[70vh] items-center justify-center bg-background px-5 py-16 text-ink">
          <section className="w-full max-w-xl rounded-2xl border border-line-subtle bg-card p-8 text-center text-card-foreground">
            <h1 className="font-display text-3xl font-semibold text-ink">{t("ordersNotFoundTitle")}</h1>
            <p className="mt-3 text-sm leading-7 text-ink-secondary">{t("ordersNotFoundDesc")}</p>
            <Link href={href("/products")} className="btn-secondary mt-7">{t("ordersBackToShop")}</Link>
          </section>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar variant="default" />
      <main id="main-content" className="min-h-[70vh] bg-background px-5 py-8 pb-24 text-ink md:py-12 md:pb-0">
        <OrderCheckout token={token} />
      </main>
      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
