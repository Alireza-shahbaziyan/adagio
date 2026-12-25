"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import {
  ORDERING_OPTIONS,
  buildStoreQuery,
  resolveOrdering,
  type StoreQueryState,
} from "@/lib/store";
import type { CategoryList } from "@/types/category";

const SELECT_CLASS =
  "h-11 w-full appearance-none rounded-xl border border-line bg-card ps-3 pe-8 text-sm font-medium text-ink outline-none transition-colors hover:border-line";

function SelectShell({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="pointer-events-none absolute end-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-secondary"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M5 7.5 10 12.5 15 7.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export default function StoreFilters({
  basePath,
  categories,
  queryState,
  resultCount,
}: {
  basePath: string;
  categories: CategoryList[];
  queryState: StoreQueryState;
  resultCount: number;
}) {
  const router = useRouter();
  const { t, href, formatNumber } = useI18n();
  const [searchValue, setSearchValue] = useState(queryState.search ?? "");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSearchValue(queryState.search ?? "");
  }, [queryState.search]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  function navigate(overrides: Partial<StoreQueryState>) {
    router.push(`${href(basePath)}${buildStoreQuery(queryState, overrides)}`);
  }

  function handleSearchChange(value: string) {
    setSearchValue(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => navigate({ search: value, page: "1" }), 400);
  }

  const activeOrdering = resolveOrdering(queryState.ordering);
  const hasActiveFilters = Boolean(
    queryState.search ||
      queryState.category ||
      queryState.featured ||
      queryState.in_stock ||
      activeOrdering !== "-published_at",
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div className="relative">
          <label htmlFor="products-search" className="sr-only">
            {t("productsSearchLabel")}
          </label>
          <Search
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-secondary"
          />
          <input
            id="products-search"
            type="search"
            value={searchValue}
            onChange={(event) => handleSearchChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              if (debounceRef.current) clearTimeout(debounceRef.current);
              navigate({ search: searchValue, page: "1" });
            }}
            placeholder={t("productsSearchPlaceholder")}
            aria-label={t("productsSearchLabel")}
            className="field-input ps-10"
          />
        </div>

        <SelectShell>
          <label htmlFor="products-category" className="sr-only">
            {t("productsCategoryLabel")}
          </label>
          <select
            id="products-category"
            value={queryState.category ?? ""}
            onChange={(event) =>
              navigate({ category: event.target.value || undefined, page: "1" })
            }
            className={SELECT_CLASS}
          >
            <option value="">{t("productsAllCategories")}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.title}
              </option>
            ))}
          </select>
        </SelectShell>

        <SelectShell>
          <label htmlFor="products-featured" className="sr-only">
            {t("productsFeaturedLabel")}
          </label>
          <select
            id="products-featured"
            value={queryState.featured ?? ""}
            onChange={(event) =>
              navigate({ featured: event.target.value || undefined, page: "1" })
            }
            className={SELECT_CLASS}
          >
            <option value="">{t("productsFeaturedAll")}</option>
            <option value="true">{t("productsFeaturedOnly")}</option>
            <option value="false">{t("productsFeaturedOff")}</option>
          </select>
        </SelectShell>

        <SelectShell>
          <label htmlFor="products-stock" className="sr-only">
            {t("productsStockLabel")}
          </label>
          <select
            id="products-stock"
            value={queryState.in_stock ?? ""}
            onChange={(event) =>
              navigate({ in_stock: event.target.value || undefined, page: "1" })
            }
            className={SELECT_CLASS}
          >
            <option value="">{t("productsStockAll")}</option>
            <option value="true">{t("productsStockIn")}</option>
            <option value="false">{t("productsStockOut")}</option>
          </select>
        </SelectShell>

        <SelectShell>
          <label htmlFor="products-ordering" className="sr-only">
            {t("productsOrderLabel")}
          </label>
          <select
            id="products-ordering"
            value={activeOrdering}
            onChange={(event) =>
              navigate({ ordering: event.target.value, page: "1" })
            }
            className={SELECT_CLASS}
          >
            {ORDERING_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.labelKey)}
              </option>
            ))}
          </select>
        </SelectShell>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-secondary" aria-live="polite">
          {t("productsCount", { count: formatNumber(resultCount) })}
        </p>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={() => router.push(href(basePath))}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs font-bold text-ink transition-colors hover:bg-action hover:text-action-foreground"
          >
            <X size={14} aria-hidden="true" />
            {t("productsClearFilters")}
          </button>
        ) : null}
      </div>
    </div>
  );
}
