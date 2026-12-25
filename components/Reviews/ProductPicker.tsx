"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n/client";
import { queryKeys } from "@/lib/queryKeys";
import type { ProductsResponse } from "@/types/products";

export interface PickedProduct {
  slug: string;
  title: string;
}

/**
 * Search-and-select product association for a review. Searches through the
 * documented products search (`/api/search`), always with the selected
 * language so results match the rest of the page.
 */
export default function ProductPicker({
  value,
  onChange,
  disabled = false,
  invalid = false,
}: {
  value: PickedProduct | null;
  onChange: (product: PickedProduct | null) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const { locale, t } = useI18n();
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.products.search(locale, debounced),
    queryFn: () =>
      apiRequest<ProductsResponse>(
        `/api/search?q=${encodeURIComponent(debounced)}&lang=${locale}`,
      ),
    enabled: debounced.length > 0,
    staleTime: 30_000,
  });

  const results = (data?.results ?? []).slice(0, 6);

  if (value) {
    return (
      <div
        className="flex items-center justify-between gap-3 rounded-xl border border-line-subtle bg-background px-4 py-3"
        aria-invalid={invalid || undefined}
      >
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{value.title}</p>
          <p dir="ltr" className="mt-0.5 truncate text-start text-xs text-ink-secondary">
            {value.slug}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => {
            onChange(null);
            setQuery("");
            setDebounced("");
          }}
          className="h-9 shrink-0 rounded-full px-3 text-xs"
        >
          {t("reviewsProductClear")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Input
        type="search"
        role="searchbox"
        aria-label={t("reviewsProductLabel")}
        placeholder={t("reviewsProductPlaceholder")}
        value={query}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={(event) => setQuery(event.target.value)}
      />

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {[0, 1].map((row) => (
            <Skeleton key={row} className="h-12 w-full rounded-xl bg-background" />
          ))}
        </div>
      ) : isError ? (
        <p role="alert" className="feedback-error rounded-xl px-4 py-3 text-sm">
          {t("reviewsProductSearchError")}
        </p>
      ) : debounced.length > 0 && results.length === 0 ? (
        <p className="rounded-xl border border-line-subtle px-4 py-3 text-sm text-ink-secondary">
          {t("reviewsProductNoResults")}
        </p>
      ) : debounced.length === 0 ? (
        <p className="text-xs leading-6 text-ink-secondary">{t("reviewsProductSearchHint")}</p>
      ) : (
        <ul className="overflow-hidden rounded-xl border border-line-subtle">
          {results.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  onChange({ slug: product.slug, title: product.title })
                }
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-start transition-colors hover:bg-action-hover hover:text-action-hover-foreground"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{product.title}</span>
                  <span dir="ltr" className="mt-0.5 block truncate text-start text-xs opacity-70">
                    {product.slug}
                  </span>
                </span>
                <Check size={16} aria-hidden="true" className="shrink-0 opacity-60" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {query ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={() => {
            setQuery("");
            setDebounced("");
          }}
          className="h-8 rounded-full px-3 text-xs"
        >
          <X size={14} aria-hidden="true" />
          {t("reviewsProductClear")}
        </Button>
      ) : null}
    </div>
  );
}
