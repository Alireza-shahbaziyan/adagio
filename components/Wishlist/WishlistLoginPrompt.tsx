"use client";

import Link from "next/link";

import { useI18n } from "@/lib/i18n/client";

export default function WishlistLoginPrompt() {
  const { t, href } = useI18n();
  const loginHref = href(`/login?next=${encodeURIComponent(href("/wishlist"))}`);

  return (
    <div className="page-container max-w-3xl pb-20 pt-10 md:pt-14">
      <div className="rounded-2xl border border-line-subtle bg-card px-6 py-16 text-center text-card-foreground">
        <p className="text-lg font-bold">{t("wishlistLoginTitle")}</p>
        <p className="mx-auto mt-2 mb-7 max-w-md text-sm leading-7 text-ink-secondary">{t("wishlistLoginDesc")}</p>
        <Link href={loginHref} className="btn-primary">{t("wishlistLoginCta")}</Link>
      </div>
    </div>
  );
}
