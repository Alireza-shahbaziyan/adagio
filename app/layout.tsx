import type { Metadata } from "next";

import { Inter as interFontForEnglishChar, yekanBakhFontForFarsiChar, nastaliq, Instrument_Serif, Anton, gofteh }
from "./fonts/fontsConfig";
import { Providers } from "@/lib/providers";
import Toast from "@/components/Toast";
import { cn } from "@/lib/utils";
import {
  canonicalUrl,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_NAME_FA,
  SITE_URL,
} from "@/lib/seo/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "آداجیو | Adagio",
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME_FA }],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "fa_IR",
    url: canonicalUrl("/"),
    title: "آداجیو | Adagio",
    description: SITE_DESCRIPTION,
    images: [
      {
        url: canonicalUrl("/og"),
        alt: "ADAGIO",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "آداجیو | Adagio",
    description: SITE_DESCRIPTION,
    images: [canonicalUrl("/og")],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa" dir="rtl" data-scroll-behavior="smooth"
      className={cn(Instrument_Serif.variable, Anton.variable, interFontForEnglishChar.variable, yekanBakhFontForFarsiChar.variable, nastaliq.variable, gofteh.variable)}
    >
      <body className="bg-background text-foreground antialiased">
        <Providers>
          {children}
          <Toast />
        </Providers>
      </body>
    </html>
  );
}
