"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ShoppingBag } from "lucide-react";
import { useQuickAdd } from "@/hooks/useQuickAdd";
import { useI18n } from "@/lib/i18n/client";
import { formatBackendAmount, parseBackendAmount } from "@/lib/price";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/products";
import { isVariantInStock } from "@/utils/variant";

export default function QuickAddToCart({ product }: { product: Product }) {
  const { locale, t } = useI18n();
  const {
    canQuickAdd,
    isPending,
    isSizeSheetOpen,
    closeSizeSheet,
    quickAdd,
    addVariant,
  } = useQuickAdd(product);

  if (!canQuickAdd) return null;

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          quickAdd();
        }}
        disabled={isPending}
        aria-label={t("productQuickAddAria", { title: product.title })}
        className={cn(
          "absolute inset-x-3 bottom-3 z-10 flex h-11 items-center justify-center gap-2",
          "rounded-full border border-line bg-card/95 px-3 text-[13px] font-bold text-ink",
          "shadow-card backdrop-blur-md transition-colors",
          "hover:bg-action hover:text-action-foreground",
          "disabled:pointer-events-none disabled:opacity-60",
        )}
      >
        {isPending ? (
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : (
          <ShoppingBag size={16} aria-hidden="true" />
        )}
        {isPending ? t("productAdding") : t("productAddToCart")}
      </button>

      <Dialog
        open={isSizeSheetOpen}
        onOpenChange={(open) => {
          if (!open) closeSizeSheet();
        }}
      >
        <DialogContent
          dir={locale === "fa" || locale === "ar" ? "rtl" : "ltr"}
          closeLabel={t("close")}
          onClick={(e) => e.stopPropagation()}
          className="max-h-[min(85dvh,560px)] w-[calc(100%-32px)] max-w-md overflow-y-auto rounded-2xl border border-line bg-popover p-5 text-popover-foreground sm:p-6"
        >
          <DialogHeader className="space-y-2 text-start">
            <DialogTitle className="text-base font-bold tracking-tight">
              {t("productQuickAddSizeTitle")}
            </DialogTitle>
            <DialogDescription className="line-clamp-2 text-xs leading-6 text-ink-secondary">
              {product.title}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {product.variants.map((variant) => {
              const priced = parseBackendAmount(variant.price) !== null;
              const purchasable = isVariantInStock(variant) && priced;
              const disabled = !purchasable || isPending;
              const optionLabel = variant.size_name || variant.size?.label || variant.sku;
              const price = formatBackendAmount(variant.price, locale);

              return (
                <button
                  key={variant.id}
                  type="button"
                  disabled={disabled}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    addVariant(variant);
                  }}
                  aria-label={
                    purchasable
                      ? t("productQuickAddSizeAria", { option: optionLabel })
                      : t("productQuickAddUnavailableAria", { option: optionLabel })
                  }
                  className={cn(
                    "flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-xl border px-3 py-2.5 text-center transition-colors",
                    purchasable
                      ? "border-line bg-background text-ink hover:bg-action hover:text-action-foreground"
                      : "cursor-not-allowed border-line-subtle bg-background/50 text-ink-secondary opacity-60",
                  )}
                >
                  <span dir="ltr" className={cn("text-sm font-bold", !purchasable && "line-through")}>
                    {optionLabel}
                  </span>
                  <span className="text-[11px]">
                    {price ?? t("productUnavailablePrice")}
                  </span>
                  {!purchasable && (
                    <span className="text-[10px]">
                      {isVariantInStock(variant) ? t("priceUnavailable") : t("productOutOfStock")}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
