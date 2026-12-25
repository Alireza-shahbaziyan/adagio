"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/config";
import { queryKeys } from "@/lib/queryKeys";
import type { Cart } from "@/types/cart";

function withLang(path: string, locale: Locale): string {
  return `${path}${path.includes("?") ? "&" : "?"}lang=${locale}`;
}

export function getCart(locale: Locale = "fa"): Promise<Cart> {
  return apiRequest<Cart>(withLang("/api/cart", locale));
}

export function addCartItem(
  sku: string,
  quantity: number,
  locale: Locale = "fa",
): Promise<Cart> {
  return apiRequest<Cart>(withLang("/api/cart/items", locale), {
    method: "POST",
    body: JSON.stringify({ sku, quantity }),
  });
}

export function updateCartItem(
  sku: string,
  quantity: number,
  locale: Locale = "fa",
): Promise<Cart> {
  return apiRequest<Cart>(withLang(`/api/cart/items/${sku}`, locale), {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(sku: string, locale: Locale = "fa"): Promise<Cart> {
  return apiRequest<Cart>(withLang(`/api/cart/items/${sku}`, locale), {
    method: "DELETE",
  });
}

export function useCart() {
  const { locale } = useI18n();
  return useQuery({
    queryKey: queryKeys.cartFor(locale),
    queryFn: () => getCart(locale),
  });
}

export function useAddCartItem() {
  const { locale } = useI18n();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sku, quantity }: { sku: string; quantity: number }) =>
      addCartItem(sku, quantity, locale),
    onSuccess: (cart) => queryClient.setQueryData(queryKeys.cartFor(locale), cart),
  });
}

export function useUpdateCartItem() {
  const { locale } = useI18n();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sku, quantity }: { sku: string; quantity: number }) =>
      updateCartItem(sku, quantity, locale),
    onSuccess: (cart) => queryClient.setQueryData(queryKeys.cartFor(locale), cart),
  });
}

export function useRemoveCartItem() {
  const { locale } = useI18n();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sku: string) => removeCartItem(sku, locale),
    onSuccess: (cart) => queryClient.setQueryData(queryKeys.cartFor(locale), cart),
  });
}

/** Total item quantity across the cart, for the Navbar/MobileBottomNav badge. */
export function useCartItemCount() {
  const { data } = useCart();
  return data?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
}
