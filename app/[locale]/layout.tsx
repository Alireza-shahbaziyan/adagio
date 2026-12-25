import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "../globals.css";
import {
  Anton,
  Instrument_Serif,
  Inter,
  dmSans,
  gofteh,
  manrope,
  nastaliq,
  notoSansArabic,
  playfairDisplay,
  yekanBakhFontForFarsiChar,
} from "../fonts/fontsConfig";
import { LocaleProvider } from "@/lib/i18n/client";
import { LOCALES, LOCALE_CONFIG, isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { Providers } from "@/lib/providers";
import { ThemeProvider } from "@/lib/theme";
import { THEME_BOOTSTRAP_SCRIPT } from "@/lib/theme-script";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";
import Toast from "@/components/Toast";
import { SITE_URL } from "@/lib/seo/site";
import LoadingProvider from "@/components/loading/LoadingProvider";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const messages = getMessages(locale);

  // Page-level metadata owns canonical, hreflang, Open Graph and robots.
  // Keeping the root layout free of a canonical URL prevents noindex pages
  // from inheriting the home canonical through Next.js metadata merging.
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${messages.brandName} | ${locale === "fa" ? BRAND.nameEn : BRAND.nameFa}`,
      template: "%s",
    },
    description: messages.footerAbout,
    applicationName: messages.brandName,
    icons: {
      icon: BRAND.logoPath,
      apple: BRAND.logoPath,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  const locale = raw;
  const config = LOCALE_CONFIG[locale];
  const messages = getMessages(locale);

  return (
    <html
      lang={config.htmlLang}
      dir={config.direction}
      data-theme="light"
      suppressHydrationWarning
      className={cn(
        Instrument_Serif.variable,
        Anton.variable,
        Inter.variable,
        yekanBakhFontForFarsiChar.variable,
        nastaliq.variable,
        gofteh.variable,
        playfairDisplay.variable,
        dmSans.variable,
        notoSansArabic.variable,
        manrope.variable,
      )}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
      </head>
      <body className="bg-background text-foreground antialiased">
        <Providers>
          <LocaleProvider locale={locale} messages={messages}>
            <ThemeProvider>
                   <LoadingProvider>
          {children}
             
              <Toast />
        </LoadingProvider> 
            </ThemeProvider>
          </LocaleProvider>
        </Providers>
      </body>
    </html>
  );
}
