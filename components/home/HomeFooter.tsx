import Image from "next/image";
import Link from "next/link";
import { InstagramLogo } from "@phosphor-icons/react/dist/ssr";

import { BRAND } from "@/lib/brand";
import type { Locale } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/routing";
import { getTranslator } from "@/lib/i18n/server";

export default function HomeFooter({
  locale,
  logo,
  showWordmark,
}: {
  locale: Locale;
  logo: string;
  showWordmark: boolean;
}) {
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);
  const year = new Date().getFullYear();
  const rights = t("rights").replace("۲۰۲۶", String(year)).replace("2026", String(year));
  const faqHref = `${href("/")}#faq`;

  const linkClass =
    "inline-block text-sm text-white/65 transition-colors hover:text-brand-platinum";

  return (
    <footer className="bg-brand-navy pb-24 text-white md:pb-8">
      <div className="page-container">
        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.8fr_1.15fr] lg:gap-8 lg:py-16">
          <section aria-label={t("brandName")} className="max-w-sm">
            <Link href={href("/")} className="inline-flex items-center gap-3">
              <Image
                src={logo}
                alt={t("brandName")}
                width={showWordmark ? 56 : 210}
                height={56}
                className={
                  showWordmark
                    ? "h-14 w-14 object-contain"
                    : "h-12 w-auto max-w-[210px] object-contain"
                }
              />
              {showWordmark ? (
                <span className="font-display text-2xl font-semibold leading-none text-white">
                  {t("brandName")}
                </span>
              ) : null}
            </Link>
            <p className="mt-5 font-display text-xl leading-8 text-brand-platinum">
              {t("whFooterTagline")}
            </p>
            <p className="mt-3 text-sm leading-7 text-white/65">
              {t("whFooterDescription")}
            </p>
          </section>

          <nav aria-label={t("whFooterQuickLinks")}>
            <p className="mb-4 text-sm font-bold text-brand-platinum">
              {t("whFooterQuickLinks")}
            </p>
            <ul className="space-y-3">
              <li>
                <Link href={href("/")} className={linkClass}>
                  {t("whNavHome")}
                </Link>
              </li>
              <li>
                <Link href={href("/products")} className={linkClass}>
                  {t("whNavProducts")}
                </Link>
              </li>
              <li>
                <Link href={href("/blog")} className={linkClass}>
                  {t("whNavBlog")}
                </Link>
              </li>
              <li>
                <Link href={faqHref} className={linkClass}>
                  {t("whNavFaq")}
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label={t("whFooterSupport")}>
            <p className="mb-4 text-sm font-bold text-brand-platinum">
              {t("whFooterSupport")}
            </p>
            <ul className="space-y-3">
              <li>
                <Link href={href("/about")} className={linkClass}>
                  {t("whNavAbout")}
                </Link>
              </li>
              <li>
                <Link href={href("/order-guide")} className={linkClass}>
                  {t("whFooterShipping")}
                </Link>
              </li>
              <li>
                <Link href={href("/terms")} className={linkClass}>
                  {t("whFooterReturns")}
                </Link>
              </li>
              <li>
                <Link href={href("/contact-me")} className={linkClass}>
                  {t("whNavContact")}
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="mb-4 text-sm font-bold text-brand-platinum">
              {t("whFooterGetInTouch")}
            </p>
            <p className="text-sm leading-7 text-white/65">{t("whFooterTouchDesc")}</p>
            <Link
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("instagramLabel")}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-accent hover:bg-accent hover:text-accent-foreground"
            >
              <InstagramLogo size={18} weight="bold" aria-hidden="true" />
              <span dir="ltr">{BRAND.instagramHandle}</span>
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>{rights}</p>
          <Link
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("instagramLabel")}
            className="inline-flex w-fit items-center gap-2 text-white/70 transition-colors hover:text-brand-platinum"
          >
            <InstagramLogo size={16} weight="bold" aria-hidden="true" />
            <span dir="ltr">{BRAND.instagramHandle}</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
