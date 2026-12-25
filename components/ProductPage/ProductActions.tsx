"use client";

import { Heart, ShoppingBag } from "lucide-react";

import { useI18n } from "@/lib/i18n/client";
import type { ProductVariant } from "@/types/products";

export default function ProductActions({
  selectedVariant,
  hasAvailableVariant,
  addToCartPending,
  onAddToCart,
  wishlisted,
  wishlistPending,
  onToggleWishlist,
}: {
  selectedVariant: ProductVariant | undefined;
  hasAvailableVariant: boolean;
  addToCartPending: boolean;
  onAddToCart: () => void;
  wishlisted: boolean;
  wishlistPending: boolean;
  onToggleWishlist: () => void;
}) {
  const { t } = useI18n();

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onAddToCart}
        disabled={!selectedVariant || addToCartPending}
        className="btn-primary min-w-52 flex-1 py-3.5"
      >
        <ShoppingBag size={18} aria-hidden="true" />
        {addToCartPending
          ? t("productAdding")
          : hasAvailableVariant
            ? t("productAddToCart")
            : t("productOutOfStock")}
      </button>
      <button
        type="button"
        onClick={onToggleWishlist}
        disabled={wishlistPending}
        aria-label={wishlisted ? t("productWishlistRemoveAria") : t("productWishlistAddAria")}
        aria-pressed={wishlisted}
        className="btn-secondary h-[52px] w-[52px] px-0"
      >
        <Heart size={19} aria-hidden="true" fill={wishlisted ? "currentColor" : "none"} />
      </button>
    </div>
  );
}
