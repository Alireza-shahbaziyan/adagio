"use client";

import type { Dispatch, SetStateAction } from "react";

import { useI18n } from "@/lib/i18n/client";

export default function ProductQuantityStepper({
  qty,
  maxQty,
  setQty,
}: {
  qty: number;
  maxQty: number;
  setQty: Dispatch<SetStateAction<number>>;
}) {
  const { t } = useI18n();

  return (
    <div className="mb-6 flex items-center gap-4">
      <span className="text-sm font-bold text-ink">{t("productQuantity")}</span>
      <div className="flex items-center overflow-hidden rounded-full border border-line bg-card text-ink">
        <button
          type="button"
          onClick={() => setQty((current) => Math.max(1, current - 1))}
          disabled={qty <= 1}
          aria-label={t("productDecreaseQty")}
          className="flex h-11 w-11 items-center justify-center text-lg transition-colors hover:bg-action-hover hover:text-action-hover-foreground disabled:opacity-40"
        >
          −
        </button>
        <span aria-live="polite" className="w-8 text-center text-sm font-bold">
          {qty}
        </span>
        <button
          type="button"
          onClick={() => setQty((current) => Math.min(maxQty, current + 1))}
          disabled={qty >= maxQty}
          aria-label={t("productIncreaseQty")}
          className="flex h-11 w-11 items-center justify-center text-lg transition-colors hover:bg-action-hover hover:text-action-hover-foreground disabled:opacity-40"
        >
          +
        </button>
      </div>
    </div>
  );
}
