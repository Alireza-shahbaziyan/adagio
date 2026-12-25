import type { Metadata } from "next";
import { redirect } from "next/navigation";

import OtpForm from "@/components/Auth/OtpForm";
import { IRAN_PHONE_PATTERN } from "@/lib/auth";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";
import { createNoIndexMetadata } from "@/lib/seo/metadata";
import { getSafeNextPath } from "@/utils/redirect";

interface PageProps {
  params: Promise<{ locale: string; phonenumber: string }>;
  searchParams: Promise<{ next?: string | string[] }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);
  return createNoIndexMetadata(`${t("loginOtpTitle")} | ${t("brandName")}`);
}

export default async function OtpPage({ params, searchParams }: PageProps) {
  const { locale: raw, phonenumber } = await params;
  const { next } = await searchParams;
  const locale: Locale = isLocale(raw) ? raw : "fa";

  if (!IRAN_PHONE_PATTERN.test(phonenumber)) {
    redirect(localizedPath(locale, "/login"));
  }

  return <OtpForm phone={phonenumber} next={getSafeNextPath(next)} />;
}
