import type { Metadata } from "next";

import LoginForm from "@/components/Auth/LoginForm";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { createNoIndexMetadata } from "@/lib/seo/metadata";
import { getSafeNextPath } from "@/utils/redirect";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string | string[] }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);
  return createNoIndexMetadata(`${t("loginTitle")} | ${t("brandName")}`);
}

export default async function LoginPage({ searchParams }: PageProps) {
  const { next } = await searchParams;
  return <LoginForm next={getSafeNextPath(next)} />;
}
