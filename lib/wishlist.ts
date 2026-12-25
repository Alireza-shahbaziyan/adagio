"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { apiRequest } from "@/lib/api-client";
import { useAppState } from "@/lib/app-state";
import { useI18n } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/config";
import { queryKeys } from "@/lib/queryKeys";
import { useMe } from "@/hooks/useMe";
import type { WishlistItem } from "@/types/wishlist";

function withLang(path: string, locale: Locale): string {
  return `${path}${path.includes("?") ? "&" : "?"}lang=${locale}`;
}

export function getWishlist(locale: Locale = "fa"): Promise<WishlistItem[]> {
  return apiRequest<WishlistItem[]>(withLang("/api/wishlist", locale));
}

export function addWishlistItem(
  slug: string,
  locale: Locale = "fa",
): Promise<WishlistItem[]> {
  return apiRequest<WishlistItem[]>(withLang("/api/wishlist/items", locale), {
    method: "POST",
    body: JSON.stringify({ slug }),
  });
}

export function removeWishlistItem(
  slug: string,
  locale: Locale = "fa",
): Promise<WishlistItem[]> {
  return apiRequest<WishlistItem[]>(withLang(`/api/wishlist/items/${slug}`, locale), {
    method: "DELETE",
  });
}

export function useWishlist() {
  const { locale } = useI18n();
  const { data: me } = useMe();
  return useQuery({
    queryKey: queryKeys.wishlistFor(locale),
    queryFn: () => getWishlist(locale),
    enabled: !!me,
  });
}

export function useAddWishlistItem() {
  const { locale } = useI18n();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (slug: string) => addWishlistItem(slug, locale),
    onSuccess: (items) => queryClient.setQueryData(queryKeys.wishlistFor(locale), items),
  });
}

export function useRemoveWishlistItem() {
  const { locale } = useI18n();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (slug: string) => removeWishlistItem(slug, locale),
    onSuccess: (items) => queryClient.setQueryData(queryKeys.wishlistFor(locale), items),
  });
}

/** Item count for the Navbar/MobileBottomNav badge. */
export function useWishlistCount() {
  const { data } = useWishlist();
  return data?.length ?? 0;
}

/** Shared auth-gated add/remove toggle used by ProductCard and ProductDetail's heart buttons. */
export function useWishlistToggle(slug: string, title: string) {
  const { t, href } = useI18n();
  const { data: me } = useMe();
  const { data } = useWishlist();
  const addItem = useAddWishlistItem();
  const removeItem = useRemoveWishlistItem();
  const { showToast } = useAppState();
  const router = useRouter();
  const isWishlisted = data?.some((item) => item.slug === slug) ?? false;

  const toggle = () => {
    if (!me) {
      showToast(t("productWishlistLoginToast"));
      router.push(href("/login"));
      return;
    }

    if (isWishlisted) {
      removeItem.mutate(slug, {
        onSuccess: () =>
          showToast(t("productWishlistRemovedToast", { title })),
        onError: (err) => showToast(err.message),
      });
    } else {
      addItem.mutate(slug, {
        onSuccess: () => showToast(t("productWishlistAddedToast", { title })),
        onError: (err) => showToast(err.message),
      });
    }
  };

  return {
    isWishlisted,
    toggle,
    isPending: addItem.isPending || removeItem.isPending,
  };
}
