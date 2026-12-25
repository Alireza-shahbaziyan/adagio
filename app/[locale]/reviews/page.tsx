import type { Metadata } from "next";

import ReviewsView from "@/components/Reviews/ReviewsView";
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
  return createNoIndexMetadata(
    `${t("reviewsTitle")} | ${t("brandName")}`,
    t("reviewsMetaDescription"),
  );
}

export default function ReviewsPage() {
  return <ReviewsView />;
}
