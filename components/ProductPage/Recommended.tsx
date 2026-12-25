"use client";

import Image from "next/image";
import Link from "next/link";

import ProductCard from "@/components/ProductCard/ProductCard";
import { useI18n } from "@/lib/i18n/client";
import type { RecentlyViewedItem } from "@/lib/hooks";
import type { Product } from "@/types/products";

export default function Recommended({
  recommended,
  recentlyViewed,
}: {
  recommended: Product[];
  recentlyViewed: RecentlyViewedItem[];
}) {
  const { t, href } = useI18n();

  return (
    <>
      {recommended.length > 0 ? (
        <section className="page-container pt-16 md:pt-24">
          <h2 className="mb-8 font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl">
            {t("productRecommendedTitle")}
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recommended.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      {recentlyViewed.length > 0 ? (
        <section className="page-container pt-14 md:pt-20">
          <h2 className="mb-6 font-display text-2xl font-semibold leading-tight tracking-tight text-ink md:text-3xl">
            {t("productRecentlyViewedTitle")}
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {recentlyViewed.map((item) => (
              <Link key={item.id} href={href(`/products/${item.slug}`)} className="w-[136px] shrink-0">
                <div className="relative mb-2 aspect-[4/5] overflow-hidden rounded-xl border border-line-subtle bg-card">
                  {item.image ? (
                    <Image src={item.image} alt={item.title} fill sizes="136px" className="object-cover" />
                  ) : null}
                </div>
                <p className="line-clamp-2 text-xs leading-6 text-ink-secondary">{item.title}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
