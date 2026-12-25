"use client";

import { useI18n } from "@/lib/i18n/client";
import { formatBackendAmount, parseBackendAmount } from "@/lib/price";
import type { ProductVariant } from "@/types/products";
import { isVariantInStock } from "@/utils/variant";

function ProductCardDec({
  title,
  variant,
}: {
  title: string;
  variant: ProductVariant[];
}) {
  const { locale, t } = useI18n();
  const hasStock = variant.some(isVariantInStock);
  const pricedVariant =
    variant.find((item) => isVariantInStock(item) && parseBackendAmount(item.price) !== null) ??
    variant.find((item) => parseBackendAmount(item.price) !== null);
  const price = formatBackendAmount(pricedVariant?.price, locale);

  return (
    <div className="min-w-0 p-4 pt-3">
      <p className="mb-2 break-words text-[17px] font-bold leading-7 text-card-foreground [overflow-wrap:anywhere]">
        {title}
      </p>
      <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
        {!hasStock ? (
          <span className="text-ink-secondary">{t("productOutOfStock")}</span>
        ) : !price ? (
          <span className="text-ink-secondary">{t("priceUnavailable")}</span>
        ) : (
          <span className="font-semibold text-card-foreground">
            {t("productFromPrice", { price })}
          </span>
        )}
      </div>
    </div>
  );
}

export default ProductCardDec;
