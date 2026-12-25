"use client";

import Image from "next/image";
import Link from "next/link";

import { InstagramIcon } from "@/components/icons";

import { BRAND } from "@/lib/brand";
import { useI18n } from "@/lib/i18n/client";

export default function Footer({ mobileBottomPad = false }: { mobileBottomPad?: boolean }) {
  const { t, href } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer
      className={`border-t border-line bg-card text-card-foreground ${
        mobileBottomPad ? "pb-24 md:pb-8" : "pb-8"
      }`}
    >
      <div className="page-container">
        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] lg:py-16">
          <section aria-label={t("brandName")} className="max-w-sm">
            <Link href={href("/")} className="inline-flex items-center gap-3">
              <Image
                src={BRAND.logoPath}
                alt=""
                width={52}
                height={52}
                className="h-12 w-12 rounded-2xl object-cover"
              />
              <span className="font-display text-2xl leading-none">{t("brandName")}</span>
            </Link>
            <p className="mt-4 text-sm leading-7 text-ink-secondary">{t("footerAbout")}</p>
            <p className="mt-4 rounded-xl border border-line-subtle bg-background/40 p-3 text-xs leading-6 text-ink">
              {t("domesticNotice")}
            </p>
          </section>

          <nav aria-label={t("shop")}>
            <p className="mb-4 text-sm font-bold text-ink">{t("shop")}</p>
            <ul className="space-y-3 text-sm text-ink-secondary">
              <li><Link className="hover:text-link hover:underline" href={href("/products")}>{t("products")}</Link></li>
              <li><Link className="hover:text-link hover:underline" href={href("/categories")}>{t("categories")}</Link></li>
              <li><Link className="hover:text-link hover:underline" href={href("/cart")}>{t("cart")}</Link></li>
              <li><Link className="hover:text-link hover:underline" href={href("/wishlist")}>{t("wishlist")}</Link></li>
            </ul>
          </nav>

          <nav aria-label={t("company")}>
            <p className="mb-4 text-sm font-bold text-ink">{t("company")}</p>
            <ul className="space-y-3 text-sm text-ink-secondary">
              <li><Link className="hover:text-link hover:underline" href={href("/about")}>{t("about")}</Link></li>
              <li><Link className="hover:text-link hover:underline" href={href("/blog")}>{t("blog")}</Link></li>
              <li><Link className="hover:text-link hover:underline" href={href("/contact-me")}>{t("contact")}</Link></li>
            </ul>
          </nav>

          <nav aria-label={t("help")}>
            <p className="mb-4 text-sm font-bold text-ink">{t("help")}</p>
            <ul className="space-y-3 text-sm text-ink-secondary">
              <li><Link className="hover:text-link hover:underline" href={href("/order-guide")}>{t("orderGuide")}</Link></li>
              <li><Link className="hover:text-link hover:underline" href={href("/terms")}>{t("terms")}</Link></li>
              <li><Link className="hover:text-link hover:underline" href={href("/orders")}>{t("orders")}</Link></li>
              <li>
                <Link
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-link hover:underline"
                  aria-label={t("instagramLabel")}
                >
                  <InstagramIcon size={16} />
                  <span dir="ltr">{BRAND.instagramHandle}</span>
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-3 border-t border-line-subtle py-6 text-xs text-ink-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>{t("rights").replace("۲۰۲۶", String(year)).replace("2026", String(year))}</p>
          <Link
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("instagramLabel")}
            className="inline-flex w-fit items-center gap-2 text-ink hover:text-link"
          >
            <InstagramIcon size={16} />
            <span dir="ltr">{BRAND.instagramHandle}</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
