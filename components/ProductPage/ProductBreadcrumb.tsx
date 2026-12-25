"use client";

import Link from "next/link";

import { useI18n } from "@/lib/i18n/client";
import type { CategoryMinimal } from "@/types/category";

export default function ProductBreadcrumb({
  category,
  productTitle,
}: {
  category?: CategoryMinimal | null;
  productTitle: string;
}) {
  const { t, href } = useI18n();

  return (
    <nav aria-label={t("breadcrumbLabel")} className="mb-8 md:mb-10">
      <ol className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
        <li><Link href={href("/")} className="hover:text-link hover:underline">{t("home")}</Link></li>
        <li aria-hidden="true">/</li>
        <li><Link href={href("/products")} className="hover:text-link hover:underline">{t("products")}</Link></li>
        {category?.slug && category.title ? (
          <>
            <li aria-hidden="true">/</li>
            <li><Link href={href(`/categories/${category.slug}`)} className="hover:text-link hover:underline">{category.title}</Link></li>
          </>
        ) : null}
        <li aria-hidden="true">/</li>
        <li className="text-ink">{productTitle}</li>
      </ol>
    </nav>
  );
}
