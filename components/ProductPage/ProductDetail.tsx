"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer";
import { useAppState } from "@/lib/app-state";
import { ApiClientError } from "@/lib/api-client";
import { useAddCartItem } from "@/lib/cart";
import { useWishlistToggle } from "@/lib/wishlist";
import { useRecentlyViewed } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/config";
import {
  formatVariantComparePrice,
  formatVariantPrice,
  getVariantComparePrice,
  getVariantPrice,
  parseBackendAmount,
  variantHasDisplayPrice,
} from "@/lib/price";
import type { Product } from "@/types/singleProduct";
import type {
  Product as ProductSummary,
  ProductImage,
  ProductVariant,
} from "@/types/products";
import { findFirstAvailableVariant, isVariantInStock } from "@/utils/variant";
import ReviewsSection from "@/components/Reviews/ReviewsSection";
import Recommended from "./Recommended";
import ProductAudioTeaser from "./ProductAudioTeaser";
import ProductBreadcrumb from "./ProductBreadcrumb";
import ProductGallery from "./ProductGallery";
import ProductSizeSelector from "./ProductSizeSelector";
import ProductQuantityStepper from "./ProductQuantityStepper";
import ProductActions from "./ProductActions";
import ProductAccordion from "./ProductAccordion";
import ProductMobileBar from "./ProductMobileBar";

function findInitialVariant(
  variants: ProductVariant[],
  locale: Locale,
): ProductVariant | undefined {
  return (
    variants.find(
      (variant) => isVariantInStock(variant) && variantHasDisplayPrice(variant, locale),
    ) ?? findFirstAvailableVariant(variants)
  );
}

export default function ProductDetail({
  product,
  recommended = [],
}: {
  product: Product;
  recommended?: ProductSummary[];
}) {
  const { locale, t, href } = useI18n();
  const { showToast } = useAppState();
  const router = useRouter();
  const addCartItem = useAddCartItem();

  // `product` arrives as serialized server data and can be missing or partial
  // at render time (route transitions, incomplete payloads). Every access is
  // therefore guarded so the page never crashes on undefined product data.
  const { isWishlisted: wishlisted, toggle: toggleWishlist, isPending: wishlistPending } =
    useWishlistToggle(product?.slug ?? "", product?.title ?? "");

  const images = useMemo<ProductImage[]>(
    () =>
      [...(product?.images ?? [])].sort(
        (a, b) => Number(b.is_primary) - Number(a.is_primary),
      ),
    [product?.images],
  );
  const variants = useMemo(() => product?.variants ?? [], [product?.variants]);
  const description = product?.description?.trim() ?? "";
  const shortDescription = product?.short_description?.trim() ?? "";

  const accordionSections = useMemo(() => {
    if (!description) return [];
    return [{ key: "description", title: t("productDescriptionTitle"), content: description }];
  }, [description, t]);

  const [selectedSize, setSelectedSize] = useState<ProductVariant["size_name"] | null>(
    () => findInitialVariant(variants, locale)?.size_name ?? null,
  );
  const [qty, setQty] = useState(1);
  const [stockMessage, setStockMessage] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string | null>(
    accordionSections[0]?.key ?? null,
  );

  const selectedVariant = selectedSize
    ? variants.find((variant) => variant.size_name === selectedSize)
    : undefined;
  const selectedPrice = formatVariantPrice(selectedVariant, locale);
  const selectedPriceNumber = parseBackendAmount(getVariantPrice(selectedVariant, locale));
  const comparePriceNumber = parseBackendAmount(
    getVariantComparePrice(selectedVariant, locale),
  );
  const comparePrice = formatVariantComparePrice(selectedVariant, locale);
  const purchasableVariant =
    selectedVariant &&
    isVariantInStock(selectedVariant) &&
    selectedPriceNumber !== null
      ? selectedVariant
      : undefined;
  const hasAvailableVariant = variants.some(isVariantInStock);
  const maxQty = purchasableVariant ? Math.max(1, purchasableVariant.stock) : 1;

  useEffect(() => {
    setQty((current) => Math.min(current, maxQty));
  }, [maxQty]);

  useEffect(() => {
    if (selectedSize === null) return;
    const variant = variants.find((item) => item.size_name === selectedSize);
    if (!isVariantInStock(variant)) {
      setSelectedSize(null);
      setStockMessage(t("productVariantOutOfStockToast"));
    }
  }, [selectedSize, variants, t]);

  function handleSelectSize(size: ProductVariant["size_name"]) {
    const variant = variants.find((item) => item.size_name === size);
    if (!isVariantInStock(variant)) return;
    setSelectedSize(size);
    setStockMessage(null);
    setQty(1);
  }

  const recentlyViewed = useRecentlyViewed(
    useMemo(
      () =>
        product?.id != null && product?.slug
          ? {
              id: product.id,
              slug: product.slug,
              title: product.title ?? "",
              image: images.find((image) => image.image)?.image ?? null,
              locale,
            }
          : null,
      [product?.id, product?.slug, product?.title, images, locale],
    ),
    locale,
  );

  function handleAddToCart() {
    if (!hasAvailableVariant) {
      showToast(t("productOutOfStockToast"));
      return;
    }
    if (!selectedSize) {
      showToast(t("productSelectVariantToast"));
      return;
    }
    if (!purchasableVariant) {
      if (selectedVariant && selectedPriceNumber === null) {
        showToast(t("productUnavailablePriceToast"));
      } else {
        setStockMessage(t("productVariantOutOfStockToast"));
        setSelectedSize(null);
      }
      return;
    }

    const quantity = Math.max(1, Math.min(qty, purchasableVariant.stock));
    setStockMessage(null);

    addCartItem.mutate(
      { sku: purchasableVariant.sku, quantity },
      {
        onSuccess: () =>
          showToast(
            t("productAddedToast", {
              quantity,
              title: purchasableVariant.size_name
                ? `${product?.title ?? ""} (${purchasableVariant.size_name})`
                : product?.title ?? "",
            }),
          ),
        onError: (error) => {
          if (
            error instanceof ApiClientError &&
            [400, 404, 409].includes(error.status)
          ) {
            setStockMessage(error.message || t("productStockChangedToast"));
            setSelectedSize(null);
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
  }

  const attributeVariant = variants.find(
    (variant) => (variant.size?.attributes?.length ?? 0) > 0,
  );
  const attributes = attributeVariant?.size?.attributes ?? [];

  return (
    <div className="min-h-screen bg-background pb-24 text-ink md:pb-0">
      <Navbar
        variant="product"
        productWishlisted={wishlisted}
        onToggleProductWishlist={toggleWishlist}
      />

      <main id="main-content">
        <div className="page-container pt-6 md:pt-10">
          <ProductBreadcrumb category={product?.category} productTitle={product?.title ?? ""} />

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-14">
            <ProductGallery images={images} productTitle={product?.title ?? ""} />

            <div className="lg:sticky lg:top-24">
              {product?.category?.slug && product.category.title ? (
                <Link
                  href={href(`/categories/${product.category.slug}`)}
                  className="mb-4 inline-flex rounded-full border border-line-subtle bg-card px-3 py-1 text-xs font-medium text-card-foreground transition-colors hover:border-line"
                >
                  {product.category.title}
                </Link>
              ) : null}

              <h1 className="font-display text-4xl font-semibold leading-[1.15] tracking-tight text-ink md:text-5xl">
                {product?.title}
              </h1>

              <div className="mt-5 flex flex-wrap items-baseline gap-3" dir="auto">
                {selectedVariant ? (
                  selectedPrice ? (
                    <>
                      <span className="text-2xl font-bold text-ink md:text-3xl">{selectedPrice}</span>
                      {comparePriceNumber !== null &&
                      selectedPriceNumber !== null &&
                      comparePriceNumber > selectedPriceNumber &&
                      comparePrice ? (
                        <span className="text-base text-ink-secondary line-through">{comparePrice}</span>
                      ) : null}
                    </>
                  ) : (
                    <span className="rounded-full border border-line px-3 py-1 text-sm font-medium text-ink">
                      {t("productUnavailablePrice")}
                    </span>
                  )
                ) : (
                  <span className="text-base font-medium text-ink-secondary">
                    {hasAvailableVariant ? t("productVariantLabel") : t("productOutOfStock")}
                  </span>
                )}
              </div>

              {shortDescription ? (
                <p className="mt-5 max-w-xl text-[15px] leading-8 text-ink-secondary">
                  {shortDescription}
                </p>
              ) : null}

              {product?.audio ? <div className="mt-6"><ProductAudioTeaser audio={product.audio} /></div> : null}

              <div className="mt-6">
                <ProductSizeSelector
                  variants={variants}
                  selectedSize={selectedSize}
                  onSelectSize={handleSelectSize}
                />
              </div>

              {stockMessage ? (
                <div role="alert" className="feedback-error mb-5 flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm leading-6">
                  <p>{stockMessage}</p>
                  <button
                    type="button"
                    onClick={() => setStockMessage(null)}
                    aria-label={t("close")}
                    className="shrink-0 px-1 text-base leading-none"
                  >
                    ×
                  </button>
                </div>
              ) : null}

              <ProductQuantityStepper qty={qty} maxQty={maxQty} setQty={setQty} />
              <ProductActions
                selectedVariant={purchasableVariant}
                hasAvailableVariant={hasAvailableVariant}
                addToCartPending={addCartItem.isPending}
                onAddToCart={handleAddToCart}
                wishlisted={wishlisted}
                wishlistPending={wishlistPending}
                onToggleWishlist={toggleWishlist}
              />

              {!description ? (
                <p className="mt-4 text-sm leading-7 text-ink-secondary">{t("productNoDescription")}</p>
              ) : null}
              <ProductAccordion
                sections={accordionSections}
                openKey={openAccordion}
                setOpenKey={setOpenAccordion}
              />
            </div>
          </div>

          {attributes.length > 0 && attributeVariant ? (
            <section className="mt-14 md:mt-20">
              <h2 className="mb-5 font-display text-2xl font-semibold leading-tight text-ink md:text-3xl">
                {t("productAttributesTitle")}
              </h2>
              <div className="overflow-hidden rounded-2xl border border-line-subtle bg-card text-card-foreground">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px] border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-line-subtle bg-background/40">
                        <th scope="col" className="px-5 py-3.5 text-start text-xs font-bold text-ink">
                          {t("productVariantLabel")}
                        </th>
                        {attributes.map((attribute) => (
                          <th
                            key={attribute.key}
                            scope="col"
                            className="px-5 py-3.5 text-start text-xs font-bold text-ink"
                          >
                            {attribute.key}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line-subtle">
                      {variants
                        .filter((variant) => (variant.size?.attributes?.length ?? 0) > 0)
                        .map((variant) => (
                          <tr key={variant.id}>
                            <td className="px-5 py-4 text-sm font-bold text-card-foreground">
                              {variant.size?.label || variant.size_name}
                            </td>
                            {variant.size?.attributes?.map((attribute, index) => (
                              <td
                                key={`${variant.id}-${attribute.key}-${index}`}
                                className="px-5 py-4 text-sm text-ink-secondary"
                              >
                                {attribute.value}
                              </td>
                            ))}
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          ) : null}
        </div>

        {product?.slug ? (
          <ReviewsSection
            target={{ type: "product", slug: product.slug }}
            title={product?.title ?? ""}
          />
        ) : null}

        <Recommended recentlyViewed={recentlyViewed} recommended={recommended} />
      </main>

      <Footer mobileBottomPad />
      <ProductMobileBar
        wishlisted={wishlisted}
        wishlistPending={wishlistPending}
        onToggleWishlist={toggleWishlist}
        selectedVariant={purchasableVariant}
        selectedPriceUnavailable={Boolean(
          selectedVariant && isVariantInStock(selectedVariant) && selectedPriceNumber === null,
        )}
        hasAvailableVariant={hasAvailableVariant}
        addToCartPending={addCartItem.isPending}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
