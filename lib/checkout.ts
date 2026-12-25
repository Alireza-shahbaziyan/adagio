"use client";

import { useMemo } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import {
  getOrders,
  getOrder,
  cancelOrder,
  updateOrderAddress,
  addOrderItem,
  updateOrderItem,
  removeOrderItem,
  getPaymentGateways,
  payOrder,
} from "@/services/orders.service";
import type { OrderListItem, PaymentGateway } from "@/types/checkout";

/**
 * The authenticated user's order history (`GET /api/orders/` is scoped to the
 * signed-in user). The endpoint is paginated: further pages load through
 * `fetchNextPage` while `hasNextPage` is true.
 */
export function useOrders(status?: string) {
  const query = useInfiniteQuery({
    queryKey: [...queryKeys.orders, { status }],
    queryFn: ({ pageParam }) => getOrders(status, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.next ? allPages.length + 1 : undefined,
  });

  const orders = useMemo<OrderListItem[]>(
    () => (query.data?.pages ?? []).flatMap((page) => page.results ?? []),
    [query.data],
  );

  return { ...query, orders };
}

export function useOrder(token: string) {
  return useQuery({
    queryKey: queryKeys.order(token),
    queryFn: () => getOrder(token),
    enabled: !!token,
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => cancelOrder(token),
    onSuccess: (_data, token) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      queryClient.invalidateQueries({ queryKey: queryKeys.order(token) });
    },
  });
}

export function useUpdateOrderAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      token,
      address_id,
    }: {
      token: string;
      address_id: number;
    }) => updateOrderAddress(token, address_id),
    onSuccess: (_data, { token }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.order(token) });
    },
  });
}

export function useAddOrderItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      token,
      sku,
      quantity,
    }: {
      token: string;
      sku: string;
      quantity: number;
    }) => addOrderItem(token, sku, quantity),
    onSuccess: (_data, { token }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.order(token) });
    },
  });
}

export function useUpdateOrderItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      token,
      itemId,
      quantity,
    }: {
      token: string;
      itemId: string;
      quantity: number;
    }) => updateOrderItem(token, itemId, quantity),
    onSuccess: (_data, { token }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.order(token) });
    },
  });
}

export function useRemoveOrderItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ token, itemId }: { token: string; itemId: string }) =>
      removeOrderItem(token, itemId),
    onSuccess: (_data, { token }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.order(token) });
    },
  });
}

export function usePaymentGateways() {
  return useQuery<PaymentGateway[]>({
    queryKey: queryKeys.gateways,
    queryFn: getPaymentGateways,
  });
}

export function usePayOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      token,
      gateway_id,
    }: {
      token: string;
      gateway_id: number;
    }) => payOrder(token, gateway_id),
    onError: (_error, { token }) => {
      // A rejected payment attempt can mean the order stopped being payable
      // (expired, paid in another tab, ...). Refresh the server's state so the
      // UI stops offering payment instead of acting on a stale `is_payable`.
      queryClient.invalidateQueries({ queryKey: queryKeys.order(token) });
    },
  });
}
