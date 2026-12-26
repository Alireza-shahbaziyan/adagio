"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { ApiClientError } from "@/lib/api-client";
import { useAddCartItem } from "@/lib/cart";
import { useAppState } from "@/lib/app-state";
import { useI18n } from "@/lib/i18n/client";
import { getVariantPrice, parseBackendAmount } from "@/lib/price";
import type { Product, ProductVariant } from "@/types/products";
import { getPurchasableVariants, isVariantInStock } from "@/utils/variant";

const DEFAULT_QUANTITY = 1;

/**
 * Quick add-to-cart flow used by product cards.
 * Variants without stock or without a usable backend price are never submitted.
 */
export function useQuickAdd(product: Product) {
  const router = useRouter();
  const { showToast } = useAppState();
  const { locale, t } = useI18n();
  const addCartItem = useAddCartItem();
  const [isSizeSheetOpen, setSizeSheetOpen] = useState(false);

  const purchasableVariants = useMemo(
    () =>
      getPurchasableVariants(product.variants).filter(
        (variant) => parseBackendAmount(getVariantPrice(variant, locale)) !== null,
      ),
    [product.variants, locale],
  );

  const addVariant = useCallback(
    (variant: ProductVariant | undefined) => {
      if (addCartItem.isPending) return;

      if (!variant || !variant.sku || !isVariantInStock(variant)) {
        showToast(t("productOutOfStockToast"));
        return;
      }

      if (parseBackendAmount(getVariantPrice(variant, locale)) === null) {
        showToast(t("productUnavailablePriceToast"));
        return;
      }

      const quantity = Math.max(1, Math.min(DEFAULT_QUANTITY, variant.stock));

      addCartItem.mutate(
        { sku: variant.sku, quantity },
        {
          onSuccess: () => {
            setSizeSheetOpen(false);
            showToast(
              t("productAddedToast", {
                quantity,
                title: variant.size_name
                  ? `${product.title} (${variant.size_name})`
                  : product.title,
              }),
            );
          },
          onError: (error) => {
            if (
              error instanceof ApiClientError &&
              [400, 404, 409].includes(error.status)
            ) {
              showToast(error.message || t("productStockChangedToast"));
              router.refresh();
              return;
            }
            showToast(
              error instanceof Error && error.message
                ? error.message
                : t("productAddErrorToast"),
            );
          },
        },
      );
    },
    [addCartItem, locale, product.title, router, showToast, t],
  );

  const quickAdd = useCallback(() => {
    if (addCartItem.isPending) return;

    if (purchasableVariants.length === 0) {
      const hasStock = product.variants.some(isVariantInStock);
      showToast(
        hasStock ? t("productUnavailablePriceToast") : t("productOutOfStockToast"),
      );
      return;
    }

    if (purchasableVariants.length === 1) {
      addVariant(purchasableVariants[0]);
      return;
    }

    setSizeSheetOpen(true);
  }, [
    addCartItem.isPending,
    product.variants,
    purchasableVariants,
    addVariant,
    showToast,
    t,
  ]);

  return {
    purchasableVariants,
    canQuickAdd: purchasableVariants.length > 0,
    isPending: addCartItem.isPending,
    isSizeSheetOpen,
    openSizeSheet: () => setSizeSheetOpen(true),
    closeSizeSheet: () => setSizeSheetOpen(false),
    quickAdd,
    addVariant,
  };
}
