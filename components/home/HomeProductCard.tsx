"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Coffee,
  Heart,
  Package,
  ShoppingCart,
} from "@phosphor-icons/react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useQuickAdd } from "@/hooks/useQuickAdd";
import { useI18n } from "@/lib/i18n/client";
import {
  getPricePerKilogram,
  getVariantWeightLabel,
  selectDisplayVariant,
} from "@/lib/home-product";
import {
  formatBackendAmount,
  formatVariantPrice,
  getVariantPrice,
  variantHasDisplayPrice,
} from "@/lib/price";
import { cn } from "@/lib/utils";
import { useWishlistToggle } from "@/lib/wishlist";
import type { Product } from "@/types/products";
import { isVariantInStock } from "@/utils/variant";

export default function HomeProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { locale, t, href } = useI18n();
  const { isWishlisted, toggle: toggleWishlist, isPending: wishlistPending } =
    useWishlistToggle(product.slug, product.title);
  const {
    isPending: addPending,
    isSizeSheetOpen,
    closeSizeSheet,
    quickAdd,
    addVariant,
  } = useQuickAdd(product);

  if (!product) return null;

  const image =
    product.images?.find((item) => item.is_primary)?.image ??
    product.images?.[0]?.image ??
    null;
  const imageAlt =
    product.images?.[0]?.alt_text?.trim() || product.title || t("productImageFallbackAlt");
  const productHref = href(`/products/${product.slug}`);

  const variants = product.variants ?? [];
  const hasStock = variants.some(isVariantInStock);
  const displayVariant = selectDisplayVariant(product, locale);
  const weightLabel = getVariantWeightLabel(displayVariant);
  const displayPriceValue = getVariantPrice(displayVariant, locale);
  const price = formatBackendAmount(displayPriceValue, locale);
  const pricePerKilogramValue = getPricePerKilogram(
    displayPriceValue,
    weightLabel,
  );
  const pricePerKilogram =
    pricePerKilogramValue === null
      ? null
      : formatBackendAmount(pricePerKilogramValue, locale);

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line-subtle bg-card text-card-foreground shadow-card transition-[border-color,box-shadow,transform] duration-300 hover:border-line hover:shadow-elevated motion-safe:hover:-translate-y-0.5">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <Link href={productHref} className="absolute inset-0 block" aria-label={product.title}>
            {image ? (
              <Image
                src={image}
                alt={imageAlt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                priority={priority}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            ) : (
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-5 text-center text-xs text-ink-secondary">
                <Coffee size={28} weight="duotone" aria-hidden="true" />
                {t("productImageFallbackAlt")}
              </span>
            )}
          </Link>

          <button
            type="button"
            disabled={wishlistPending}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              toggleWishlist();
            }}
            aria-label={
              isWishlisted ? t("productWishlistRemoveAria") : t("productWishlistAddAria")
            }
            aria-pressed={isWishlisted}
            className="absolute start-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-line-subtle bg-card/90 text-card-foreground backdrop-blur-md transition-colors hover:border-accent hover:text-accent disabled:opacity-60"
          >
            <Heart
              size={16}
              weight={isWishlisted ? "fill" : "bold"}
              aria-hidden="true"
            />
          </button>

          {!hasStock ? (
            <span className="absolute end-3 top-3 z-10 rounded-full bg-brand-navy px-3 py-1 text-[11px] font-bold text-white">
              {t("productOutOfStock")}
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-4 md:p-5">
          <Link href={productHref} className="block">
            <h3 className="line-clamp-2 min-h-[3rem] text-[15px] font-bold leading-6 text-card-foreground transition-colors hover:text-accent">
              {product.title}
            </h3>
          </Link>

          <dl className="mt-3 space-y-2 border-t border-line-subtle pt-3 text-xs">
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-ink-secondary">
                <Package size={14} weight="bold" aria-hidden="true" />
                {t("whProductWeight")}
              </dt>
              <dd dir="auto" className="text-end font-semibold text-card-foreground">
                {weightLabel ?? "—"}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-secondary">{t("whProductWholesalePrice")}</dt>
              <dd className="font-bold text-card-foreground">
                {price ? (
                  <span dir="ltr">{price}</span>
                ) : (
                  <span className="font-normal text-ink-secondary">
                    {t("priceUnavailable")}
                  </span>
                )}
              </dd>
            </div>

            {pricePerKilogram ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-secondary">{t("whProductPricePerKg")}</dt>
                <dd className="font-semibold text-card-foreground">
                  <span dir="ltr">{pricePerKilogram}</span>
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="mt-auto pt-4">
            <button
              type="button"
              onClick={quickAdd}
              disabled={addPending}
              aria-label={t("productQuickAddAria", { title: product.title })}
              className="btn-primary w-full text-sm"
            >
              {addPending ? (
                <span
                  aria-hidden="true"
                  className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                />
              ) : (
                <ShoppingCart size={17} weight="bold" aria-hidden="true" />
              )}
              {addPending ? t("productAdding") : t("productAddToCart")}
            </button>
          </div>
        </div>
      </article>

      <Dialog
        open={isSizeSheetOpen}
        onOpenChange={(open) => {
          if (!open) closeSizeSheet();
        }}
      >
        <DialogContent
          dir={locale === "fa" || locale === "ar" ? "rtl" : "ltr"}
          closeLabel={t("close")}
          onClick={(event) => event.stopPropagation()}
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
            {variants.map((variant) => {
              const priced = variantHasDisplayPrice(variant, locale);
              const purchasable = isVariantInStock(variant) && priced;
              const disabled = !purchasable || addPending;
              const optionLabel = variant.size_name || variant.size?.label || variant.sku;
              const optionPrice = formatVariantPrice(variant, locale);

              return (
                <button
                  key={variant.id}
                  type="button"
                  disabled={disabled}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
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
                  <span
                    dir="ltr"
                    className={cn("text-sm font-bold", !purchasable && "line-through")}
                  >
                    {optionLabel}
                  </span>
                  <span className="text-[11px]">
                    {optionPrice ?? t("productUnavailablePrice")}
                  </span>
                  {!purchasable ? (
                    <span className="text-[10px]">
                      {isVariantInStock(variant)
                        ? t("priceUnavailable")
                        : t("productOutOfStock")}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
