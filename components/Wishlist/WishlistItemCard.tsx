"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";

import { useRemoveWishlistItem } from "@/lib/wishlist";
import { useAppState } from "@/lib/app-state";
import { useI18n } from "@/lib/i18n/client";
import { Button } from "@/components/ui/button";
import type { WishlistItem } from "@/types/wishlist";

export default function WishlistItemCard({ item }: { item: WishlistItem }) {
  const removeItem = useRemoveWishlistItem();
  const { showToast } = useAppState();
  const { t, href, formatDate } = useI18n();

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line-subtle bg-card p-4 text-card-foreground md:p-5">
      <Link href={href(`/products/${item.slug}`)} className="min-w-0 flex-1">
        <p className="mb-1 truncate text-[15px] font-bold text-card-foreground">{item.title}</p>
        <p className="text-xs text-ink-secondary">{t("wishlistAddedAt", { date: formatDate(item.created_at) })}</p>
      </Link>

      <Button
        variant="ghost"
        size="icon-sm"
        disabled={removeItem.isPending}
        aria-label={t("wishlistRemoveAria")}
        onClick={() =>
          removeItem.mutate(item.slug, {
            onSuccess: () => showToast(t("wishlistRemovedToast", { title: item.title })),
            onError: (error) => showToast(error.message),
          })
        }
      >
        <Trash2 size={17} aria-hidden="true" />
      </Button>
    </div>
  );
}
