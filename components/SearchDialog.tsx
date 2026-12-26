"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n/client";
import { formatVariantPrice, getVariantPrice, parseBackendAmount } from "@/lib/price";
import { queryKeys } from "@/lib/queryKeys";
import type { ProductsResponse } from "@/types/products";

export default function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { locale, t, href, formatNumber } = useI18n();
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setDebounced("");
    }
  }, [open]);

  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.products.search(locale, debounced),
    queryFn: () =>
      apiRequest<ProductsResponse>(
        `/api/search?q=${encodeURIComponent(debounced)}&lang=${locale}`,
      ),
    enabled: debounced.length > 0,
    staleTime: 30_000,
  });

  const results = data?.results ?? [];

  function handleSelect(slug: string) {
    onOpenChange(false);
    router.push(href(`/products/${slug}`));
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("searchTitle")}
      description={t("searchDescription")}
    >
      <Command shouldFilter={false}>
        <CommandInput
          placeholder={t("searchPlaceholder")}
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          {debounced.length === 0 ? (
            <CommandEmpty>{t("searchHint")}</CommandEmpty>
          ) : isLoading ? (
            <div className="flex flex-col gap-2 p-2">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-12 w-full" />
              ))}
            </div>
          ) : isError ? (
            <CommandEmpty>{t("searchError")}</CommandEmpty>
          ) : results.length === 0 ? (
            <CommandEmpty>{t("searchNoResults")}</CommandEmpty>
          ) : (
            <CommandGroup heading={t("searchResults", { count: formatNumber(data?.count ?? results.length) })}>
              {results.map((product) => {
                const image = product.images?.[0]?.image;
                const priceValue =
                  product.variants.find(
                    (variant) => parseBackendAmount(getVariantPrice(variant, locale)) !== null,
                  ) ?? product.variants[0];
                const price = formatVariantPrice(priceValue, locale);

                return (
                  <CommandItem
                    key={product.id}
                    value={`${product.title} ${product.slug}`}
                    onSelect={() => handleSelect(product.slug)}
                  >
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-background">
                      {image && (
                        <Image
                          src={image}
                          alt={product.title}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col overflow-hidden">
                      <span className="truncate">{product.title}</span>
                      <span className="text-xs text-ink-secondary">
                        {price ?? t("priceUnavailable")}
                      </span>
                    </div>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
