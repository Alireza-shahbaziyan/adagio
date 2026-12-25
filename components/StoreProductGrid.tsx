"use client";

import Link from "next/link";

import ProductCard from "@/components/ProductCard/ProductCard";
import { useI18n } from "@/lib/i18n/client";
import type { Product } from "@/types/products";

export default function StoreProductGrid({
  products,
  clearFiltersHref,
  hasActiveFilters,
}: {
  products: Product[];
  clearFiltersHref: string;
  hasActiveFilters: boolean;
}) {
  const { t } = useI18n();

  if (products.length === 0) {
    return (
      <section id="products-grid" className="page-container pb-10">
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-16 text-center text-card-foreground">
          <p className="text-lg font-bold">
            {hasActiveFilters ? t("productsEmptyFilteredTitle") : t("productsEmptyTitle")}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink-secondary">
            {hasActiveFilters ? t("productsEmptyFilteredDesc") : t("productsEmptyDesc")}
          </p>
          {hasActiveFilters ? (
            <Link href={clearFiltersHref} className="btn-primary mt-6">
              {t("productsClearFilters")}
            </Link>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section id="products-grid" className="page-container pb-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} priority={index < 4} />
        ))}
      </div>
    </section>
  );
}
