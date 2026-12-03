"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar/Navbar";
import ProductFooter from "@/components/ProductFooter";
import { useAppState } from "@/lib/app-state";
import { ApiClientError } from "@/lib/api-client";
import { useAddCartItem } from "@/lib/cart";
import { useWishlistToggle } from "@/lib/wishlist";
import { useRecentlyViewed } from "@/lib/hooks";
import { Product } from "@/types/singleProduct";
import type {
  Product as ProductSummary,
  ProductImage,
  ProductVariant,
} from "@/types/products";
import { findFirstAvailableVariant, isVariantInStock } from "@/utils/variant";
import Recommended from "./Recommended";
import ProductAudioTeaser from "./ProductAudioTeaser";
import ProductBreadcrumb from "./ProductBreadcrumb";
import ProductGallery from "./ProductGallery";
import ProductSizeSelector from "./ProductSizeSelector";
import ProductQuantityStepper from "./ProductQuantityStepper";
import ProductActions from "./ProductActions";
import ProductAccordion from "./ProductAccordion";
import ProductMobileBar from "./ProductMobileBar";

import { formatPrice } from "@/lib/utils";
import { categoryPath } from "@/lib/seo/site";
import Link from "next/link";


export default function ProductDetail({
  product,
  recommended = [],
}: {
  product: Product;
  recommended?: ProductSummary[];
}) {
  const { showToast } = useAppState();
  const router = useRouter();
  const addCartItem = useAddCartItem();

  const {
    isWishlisted: wishlisted,
    toggle: toggleWishlist,
    isPending: wishlistPending,
  } = useWishlistToggle(product.slug, product.title);

  const images = useMemo<ProductImage[]>(
    () =>
      [...(product.images ?? [])].sort(
        (a, b) => Number(b.is_primary) - Number(a.is_primary),
      ),
    [product.images],
  );

  const variants = useMemo(() => product.variants ?? [], [product.variants]);
  const primaryCollection = product.collections?.[0];
  const description = product.description || "توضیحات این محصول ثبت نشده. ";
  const short_dec =
    product.short_description ?? "توضیحاتی برای این محصول ثبت نشده.";

  const accordionSections = useMemo(() => {
    const sections: { key: string; title: string; content: string }[] = [];
    if (description) {
      sections.push({
        key: "description",
        title: "توضیحات کامل محصول",
        content: description,
      });
    }
    // if (product.tags?.length) {
    //   sections.push({
    //     key: "tags",
    //     title: "برچسب‌ها",
    //     content: product.tags.map((t) => t.title).join("، "),
    //   });
    // }
    return sections;
  }, [description]);

  const [selectedSize, setSelectedSize] = useState<
    ProductVariant["size_name"] | null
  >(() => findFirstAvailableVariant(variants)?.size_name ?? null);
  const [qty, setQty] = useState(1);
  const [stockMessage, setStockMessage] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string | null>(
    accordionSections[0]?.key ?? null,
  );

  const selectedVariant = selectedSize
    ? variants.find((v) => v.size_name === selectedSize)
    : undefined;
  const purchasableVariant = isVariantInStock(selectedVariant)
    ? selectedVariant
    : undefined;
  const hasAvailableVariant = variants.some(isVariantInStock);
  const maxQty = purchasableVariant
    ? Math.max(1, purchasableVariant.stock)
    : 1;

  useEffect(() => {
    setQty((q) => Math.min(q, maxQty));
  }, [maxQty]);

  // If fresh product data shows that the selected size sold out (or was
  // deactivated), drop the selection instead of keeping a stale variant.
  useEffect(() => {
    if (selectedSize === null) return;

    const variant = variants.find((v) => v.size_name === selectedSize);

    if (!isVariantInStock(variant)) {
      setSelectedSize(null);
      setStockMessage(
        "موجودی سایز انتخاب‌شده تمام شد. لطفاً سایز دیگری انتخاب کن.",
      );
    }
  }, [selectedSize, variants]);

  const handleSelectSize = (size: ProductVariant["size_name"]) => {
    const variant = variants.find((v) => v.size_name === size);
    if (!isVariantInStock(variant)) return;

    setSelectedSize(size);
    setStockMessage(null);
    setQty(1);
  };

  const recentlyViewed = useRecentlyViewed(
    useMemo(
      () => ({
        id: product.id,
        slug: product.slug,
        title: product.title,
        image: images[0]?.image ?? null,
      }),
      [product.id, product.slug, product.title, images],
    ),
  );

const handleAddToCart = () => {
    if (!hasAvailableVariant) {
      showToast("این محصول موجود نیست");
      return;
    }

    if (!selectedSize) {
      showToast("لطفاً سایز را انتخاب کن");
      return;
    }

    if (!purchasableVariant) {
      setStockMessage("این سایز موجود نیست. لطفاً سایز دیگری انتخاب کن.");
      setSelectedSize(null);
      return;
    }

    const quantity = Math.max(1, Math.min(qty, purchasableVariant.stock));

    setStockMessage(null);

    addCartItem.mutate(
      { sku: purchasableVariant.sku, quantity },
      {
        onSuccess: () =>
          showToast(
            `${quantity} عدد اضافه شد — ${product.title}، سایز ${purchasableVariant.size_name}`,
          ),
        onError: (error) => {
          if (
            error instanceof ApiClientError &&
            [400, 404, 409].includes(error.status)
          ) {
            setStockMessage(
              error.message ||
                "موجودی این محصول تغییر کرده است. لطفاً سایز را دوباره انتخاب کن.",
            );
            setSelectedSize(null);
            router.refresh();
            return;
          }

          showToast(
            error instanceof Error
              ? error.message
              : "افزودن به سبد خرید ناموفق بود",
          );
        },
      },
    );
  };

  const handleBuyNow = () => {
    if (!hasAvailableVariant) {
      showToast("این محصول موجود نیست");
      return;
    }

    if (!selectedSize) {
      showToast("لطفاً سایز را انتخاب کن");
      return;
    }

    if (!purchasableVariant) {
      setStockMessage("این سایز موجود نیست. لطفاً سایز دیگری انتخاب کن.");
      setSelectedSize(null);
      return;
    }

    showToast("این بخش کامل نیست . لطفا از سبد خرید استفاده کنید");
  };

  return (
    <div
      dir="rtl"
      lang="fa"
      className="relative min-h-screen bg-primary-foreground pb-24 text-white md:pb-0"
    >
      <Navbar
        variant="product"
        productWishlisted={wishlisted}
        onToggleProductWishlist={toggleWishlist}
      />

      <div className="mx-auto max-w-350 px-5 pt-8 md:px-16 md:pt-12">
        <ProductBreadcrumb
          category={product.category}
          collections={product.collections}
          productTitle={product.title}
        />

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-18">
          <ProductGallery images={images} productTitle={product.title} />
          {/* Purchase card */}
          <div className="static md:sticky md:top-25">
            <p className="mb-4 text-xs tracking-[1px] text-muted-foreground">
              {primaryCollection?.title ?? "محصولات"}
            </p>
            <h1 className="mb-5   text-[28px] font-black leading-[1.3] text-foreground md:text-[44px]">
              {product.title}
            </h1>
            <div
              style={{ direction: "ltr", textAlign: "right" }}
              className="mb-7 text-2xl text-foreground"
            >
              {selectedVariant ? (
                <>
                  <p className="flex flex-row-reverse gap-1 ">
                    <span>{formatPrice(selectedVariant.price)}</span>
                  </p>
                  {selectedVariant.compare_price != null &&
                    selectedVariant.compare_price > selectedVariant.price && (
                      <span className="ms-2 text-base text-[#6b6b6b] line-through">
                        {formatPrice(selectedVariant.compare_price)}
                      </span>
                    )}
                </>
              ) : (
                hasAvailableVariant ? "انتخاب سایز" : "ناموجود"
              )}
            </div>

            <p className="mb-9 max-w-110 text-[15px] leading-[1.9] text-muted-foreground">
              {short_dec}
            </p>
            {product.audio && <ProductAudioTeaser audio={product.audio} />}

            <ProductSizeSelector
              variants={variants}
              selectedSize={selectedSize}
              onSelectSize={handleSelectSize}
            />

            {stockMessage && (
              <div
                role="alert"
                className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive"
              >
                <p>{stockMessage}</p>
                <button
                  type="button"
                  onClick={() => setStockMessage(null)}
                  aria-label="بستن پیام موجودی"
                  className="shrink-0 text-base leading-none opacity-70 transition-opacity hover:opacity-100"
                >
                  ×
                </button>
              </div>
            )}

            <ProductQuantityStepper qty={qty} maxQty={maxQty} setQty={setQty} />
            <ProductActions
              selectedVariant={purchasableVariant}
              hasAvailableVariant={hasAvailableVariant}
              addToCartPending={addCartItem.isPending}
              onAddToCart={handleAddToCart}
              wishlisted={wishlisted}
              wishlistPending={wishlistPending}
              onToggleWishlist={toggleWishlist}
              onBuyNow={handleBuyNow}
            />
            <p className="py-2 text-sm">
              دسته بندی : 
            <Link className="mx-2 underline hover:text-gray-500" href={categoryPath(product.category.slug)}>{product.category.title}</Link>
            </p>
            
            <ProductAccordion
              sections={accordionSections}
              openKey={openAccordion}
              setOpenKey={setOpenAccordion}
            />
          </div>
          <div className="w-full ">
            <div className="mb-5">
              <h3 className="text-lg font-bold text-foreground">
                راهنمای سایز
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                تمام اندازه‌ها بر حسب سانتی‌متر هستند.
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-border">
              <div className="overflow-x-auto">
                <table className="w-full min-w-3xs border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border bg-[#111]">
                      <th className="px-5 py-4 text-right text-xs font-medium tracking-wide text-muted-foreground">
                        سایز
                      </th>

                      {product.variants[0]?.size?.attributes?.map(
                        (attr, index) => (
                          <th
                            key={`${attr.key}-${index}`}
                            className="px-5 py-4 text-right text-xs font-medium tracking-wide text-muted-foreground"
                          >
                            {attr.key}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {product.variants.map((variant: ProductVariant) => (
                      <tr
                        key={variant.id}
                        className="group transition-colors hover:bg-white/3"
                      >
                        <td className="px-5 py-5 font-bold text-foreground">
                          <span className="inline-flex min-w-12 items-center justify-center rounded-full border border-border px-3 py-1 text-xs">
                            {variant.size?.label}
                          </span>
                        </td>

                        {variant.size?.attributes?.map((attr, index) => (
                          <td
                            key={`${variant.id}-${attr.key}-${index}`}
                            className="px-5 py-5 text-sm text-muted-foreground transition-colors group-hover:text-foreground"
                          >
                            {attr.value}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Recommended recentlyViewed={recentlyViewed} recommended={recommended} />

      <ProductFooter />

      <ProductMobileBar
        wishlisted={wishlisted}
        wishlistPending={wishlistPending}
        onToggleWishlist={toggleWishlist}
        selectedVariant={purchasableVariant}
        hasAvailableVariant={hasAvailableVariant}
        addToCartPending={addCartItem.isPending}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
