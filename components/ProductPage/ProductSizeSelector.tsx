"use client";

import { useI18n } from "@/lib/i18n/client";
import type { ProductVariant } from "@/types/products";
import { isVariantInStock } from "@/utils/variant";

export default function ProductSizeSelector({
  variants,
  selectedSize,
  onSelectSize,
}: {
  variants: ProductVariant[];
  selectedSize: ProductVariant["size_name"] | null;
  onSelectSize: (size: ProductVariant["size_name"]) => void;
}) {
  const { t } = useI18n();
  if (variants.length === 0) return null;

  return (
    <div className="mb-7">
      <p className="mb-3 text-sm font-bold text-ink">{t("productVariantLabel")}</p>
      <div className="flex flex-wrap gap-2.5">
        {variants.map((variant) => {
          const active = selectedSize === variant.size_name;
          const disabled = !isVariantInStock(variant);
          const label = variant.size_name || variant.size?.label || variant.sku;

          return (
            <button
              key={variant.id}
              type="button"
              disabled={disabled}
              aria-label={disabled ? `${label} — ${t("productOutOfStock")}` : label}
              aria-pressed={active}
              onClick={() => {
                if (disabled) return;
                onSelectSize(variant.size_name);
              }}
              className={`min-w-12 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "border-action bg-action text-action-foreground"
                  : disabled
                    ? "cursor-not-allowed border-line-subtle bg-background/40 text-ink-secondary line-through opacity-60"
                    : "border-line bg-card text-ink hover:bg-action-hover hover:text-action-hover-foreground"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
