import type { Metadata } from "next";

import OrdersContent from "@/components/Orders/OrdersContent";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { createNoIndexMetadata } from "@/lib/seo/metadata";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);
  return createNoIndexMetadata(`${t("ordersTitle")} | ${t("brandName")}`, t("ordersMetaDescription"));
}

export default function OrdersPage() {
  return <OrdersContent />;
}
