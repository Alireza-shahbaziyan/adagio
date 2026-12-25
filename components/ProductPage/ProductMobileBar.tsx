"use client";

import { Heart, ShoppingBag } from "lucide-react";

import { useI18n } from "@/lib/i18n/client";
import { formatBackendAmount } from "@/lib/price";
import type { ProductVariant } from "@/types/products";

export default function ProductMobileBar({
  wishlisted,
  wishlistPending,
  onToggleWishlist,
  selectedVariant,
  hasAvailableVariant,
  selectedPriceUnavailable,
  addToCartPending,
  onAddToCart,
}: {
  wishlisted: boolean;
  wishlistPending: boolean;
  onToggleWishlist: () => void;
  selectedVariant: ProductVariant | undefined;
  hasAvailableVariant: boolean;
  selectedPriceUnavailable: boolean;
  addToCartPending: boolean;
  onAddToCart: () => void;
}) {
  const { locale, t } = useI18n();
  const price = formatBackendAmount(selectedVariant?.price, locale);

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[90] flex gap-3 border-t border-line-subtle bg-card/95 px-4 pt-3 text-card-foreground backdrop-blur-md md:hidden"
      style={{ paddingBottom: "calc(12px + env(safe-area-inset-bottom))" }}
    >
      <button
        type="button"
        onClick={onToggleWishlist}
        disabled={wishlistPending}
        aria-label={wishlisted ? t("productWishlistRemoveAria") : t("productWishlistAddAria")}
        aria-pressed={wishlisted}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink disabled:opacity-50"
      >
        <Heart size={18} aria-hidden="true" fill={wishlisted ? "currentColor" : "none"} />
      </button>
      <button
        type="button"
        onClick={onAddToCart}
        disabled={!selectedVariant || addToCartPending}
        className="btn-primary h-12 flex-1"
      >
        <ShoppingBag size={17} aria-hidden="true" />
        {selectedPriceUnavailable
          ? t("productUnavailablePrice")
          : selectedVariant
            ? price
              ? `${t("productAddToCart")} · ${price}`
              : t("productUnavailablePrice")
            : hasAvailableVariant
              ? t("productVariantLabel")
              : t("productOutOfStock")}
      </button>
    </div>
  );
}
