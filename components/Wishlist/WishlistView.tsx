"use client";

import Link from "next/link";

import { useMe } from "@/hooks/useMe";
import { useWishlist } from "@/lib/wishlist";
import { useI18n } from "@/lib/i18n/client";
import { Skeleton } from "@/components/ui/skeleton";
import WishlistLoginPrompt from "@/components/Wishlist/WishlistLoginPrompt";
import WishlistGrid from "@/components/Wishlist/WishlistGrid";

function WishlistSkeleton() {
  return (
    <div className="page-container max-w-3xl pb-20 pt-10 md:pt-14">
      <div className="flex flex-col gap-4">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-24 w-full rounded-2xl bg-card" />
        ))}
      </div>
    </div>
  );
}

export default function WishlistView() {
  const { data: me, isLoading: meLoading } = useMe();
  const { t, href } = useI18n();

  if (meLoading) return <WishlistSkeleton />;
  if (!me) return <WishlistLoginPrompt />;

  return <AuthedWishlist title={t("wishlistTitle")} emptyTitle={t("wishlistEmptyTitle")} emptyDesc={t("wishlistEmptyDesc")} goShop={t("wishlistGoShop")} shopHref={href("/products")} />;
}

function AuthedWishlist({
  title,
  emptyTitle,
  emptyDesc,
  goShop,
  shopHref,
}: {
  title: string;
  emptyTitle: string;
  emptyDesc: string;
  goShop: string;
  shopHref: string;
}) {
  const { data, isLoading, isError } = useWishlist();

  if (isLoading) return <WishlistSkeleton />;
  if (isError) return <WishlistLoginPrompt />;

  const items = data ?? [];

  if (items.length === 0) {
    return (
      <div className="page-container max-w-3xl pb-20 pt-10 md:pt-14">
        <h1 className="mb-8 font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-5xl">
          {title}
        </h1>
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-16 text-center text-card-foreground">
          <p className="text-lg font-bold">{emptyTitle}</p>
          <p className="mt-2 mb-7 text-sm text-ink-secondary">{emptyDesc}</p>
          <Link href={shopHref} className="btn-primary">{goShop}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container max-w-3xl pb-20 pt-10 md:pt-14">
      <h1 className="mb-8 font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-5xl">
        {title}
      </h1>
      <WishlistGrid items={items} />
    </div>
  );
}
