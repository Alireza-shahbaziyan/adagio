"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";

import { useWishlistToggle } from "@/lib/wishlist";
import { useI18n } from "@/lib/i18n/client";
import type { Product } from "@/types/products";
import ProductCardDec from "./ProductCardDec";
import QuickAddToCart from "./QuickAddToCart";

export default function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  interactive?: boolean;
  priority?: boolean;
}) {
  const { t, href } = useI18n();
  const { isWishlisted, toggle: toggleWishlist, isPending } = useWishlistToggle(
    product.slug,
    product.title,
  );

  if (!product) return null;

  const image = product.images?.find((item) => item.is_primary)?.image ?? product.images?.[0]?.image ?? null;
  const imageAlt =
    product.images?.[0]?.alt_text?.trim() || product.title || t("productImageFallbackAlt");
  const productHref = href(`/products/${product.slug}`);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line-subtle bg-card text-card-foreground transition-colors hover:border-line">
      <div className="relative aspect-[4/5] overflow-hidden bg-background">
        <Link href={productHref} className="absolute inset-0 block" aria-label={product.title}>
          {image ? (
            <Image
              src={image}
              alt={imageAlt}
              fill
              sizes="(max-width: 768px) 90vw, (max-width: 1280px) 45vw, 25vw"
              priority={priority}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-ink-secondary">
              {t("productImageFallbackAlt")}
            </div>
          )}
        </Link>

        <button
          type="button"
          disabled={isPending}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist();
          }}
          aria-label={isWishlisted ? t("productWishlistRemoveAria") : t("productWishlistAddAria")}
          aria-pressed={isWishlisted}
          className="absolute start-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-line-subtle bg-card/90 text-ink backdrop-blur-md transition-colors hover:border-line disabled:opacity-60"
        >
          <Heart size={17} aria-hidden="true" fill={isWishlisted ? "currentColor" : "none"} />
        </button>

        <QuickAddToCart product={product} />
      </div>

      <Link href={productHref} className="block flex-1">
        <ProductCardDec variant={product.variants} title={product.title} />
      </Link>
    </article>
  );
}
