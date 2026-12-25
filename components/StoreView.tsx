import Link from "next/link";

import StoreFilters from "@/components/StoreFilters";
import StorePagination from "@/components/StorePagination";
import StoreProductGrid from "@/components/StoreProductGrid";
import type { Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";
import { PRODUCTS_PAGE_SIZE, type StoreQueryState } from "@/lib/store";
import type { CategoryList } from "@/types/category";
import type { ProductsResponse } from "@/types/products";

export default function StoreView({
  locale,
  title,
  description,
  breadcrumb,
  categories,
  products,
  currentPage,
  queryState,
}: {
  locale: Locale;
  title: string;
  description?: string;
  breadcrumb: { label: string; href?: string }[];
  categories: CategoryList[];
  products: ProductsResponse;
  currentPage: number;
  queryState: StoreQueryState;
}) {
  const { t } = getTranslator(locale);
  const totalPages = Math.max(1, Math.ceil(products.count / PRODUCTS_PAGE_SIZE));
  const hasActiveFilters = Boolean(
    queryState.search ||
      queryState.category ||
      queryState.featured ||
      queryState.in_stock ||
      (queryState.ordering && queryState.ordering !== "-published_at"),
  );
  const basePath = localizedPath(locale, "/products");

  return (
    <div>
      <section className="page-container pb-8 pt-6 md:pt-10">
        <nav aria-label={t("breadcrumbLabel")} className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
            {breadcrumb.map((item, index) => (
              <li key={item.label} className="flex items-center gap-2">
                {index > 0 ? <span aria-hidden="true">/</span> : null}
                {item.href ? (
                  <Link href={localizedPath(locale, item.href)} className="hover:text-link hover:underline">
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-ink">{item.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="mb-8 max-w-3xl">
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-6xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-4 text-sm leading-7 text-ink-secondary md:text-base">{description}</p>
          ) : null}
        </div>

        <StoreFilters
          basePath="/products"
          categories={categories}
          queryState={queryState}
          resultCount={products.count}
        />
      </section>

      <StoreProductGrid
        products={products.results}
        clearFiltersHref={basePath}
        hasActiveFilters={hasActiveFilters}
      />

      <StorePagination
        basePath="/products"
        currentPage={currentPage}
        totalPages={totalPages}
        queryState={queryState}
      />
    </div>
  );
}
