import Image from "next/image";
import Link from "next/link";

import Footer from "@/components/Footer";
import { BRAND } from "@/lib/brand";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";

export default async function LoginLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);

  return (
    <>
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-5 py-16 text-ink">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,var(--line-subtle),transparent_45%)]"
        />
        <Link
          href={localizedPath(locale, "/")}
          className="absolute start-5 top-5 z-10 inline-flex items-center gap-2.5 rounded-full border border-line-subtle bg-card px-3 py-2 text-card-foreground md:start-8 md:top-8"
        >
          <Image src={BRAND.logoPath} alt="" width={34} height={34} className="h-8 w-8 rounded-lg object-cover" />
          <span className="font-display text-lg leading-none">{t("brandName")}</span>
        </Link>

        <div className="relative z-[1] w-full max-w-md rounded-3xl border border-line bg-card p-6 text-card-foreground shadow-elevated md:p-9">
          {children}
        </div>
      </div>
      <Footer />
    </>
  );
}
