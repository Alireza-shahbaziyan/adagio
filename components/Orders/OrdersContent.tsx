"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import OrderStatusBadge from "@/components/Orders/OrderStatusBadge";
import ShippingStatusBadge from "@/components/Orders/ShippingStatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useMembership } from "@/hooks/useMembership";
import { useOrders } from "@/lib/checkout";
import { useI18n } from "@/lib/i18n/client";
import { formatBackendAmount } from "@/lib/price";
import type { OrderStatus } from "@/types/checkout";

const ORDER_STATUSES: OrderStatus[] = [
  "pending_payment",
  "processing",
  "paid",
  "cancelled",
  "expired",
  "refunded",
];

function StatusFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const activeStatus = searchParams.get("status") ?? "";

  function handleStatusChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("status", value);
    else params.delete("status");
    params.delete("page");
    const query = params.toString();
    router.push(query ? `?${query}` : "?", { scroll: false });
  }

  const chipClass = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
      active
        ? "border-action bg-action text-action-foreground"
        : "border-line-subtle bg-card text-ink-secondary hover:border-line"
    }`;

  const labelFor = (status: OrderStatus) => {
    switch (status) {
      case "pending_payment": return t("ordersStatusPendingPayment");
      case "processing": return t("ordersStatusProcessing");
      case "paid": return t("ordersStatusPaid");
      case "cancelled": return t("ordersStatusCancelled");
      case "expired": return t("ordersStatusExpired");
      case "refunded": return t("ordersStatusRefunded");
    }
  };

  return (
    <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
      <button type="button" onClick={() => handleStatusChange("")} className={chipClass(activeStatus === "")}>
        {t("ordersFilterAll")}
      </button>
      {ORDER_STATUSES.map((status) => (
        <button key={status} type="button" onClick={() => handleStatusChange(status)} className={chipClass(activeStatus === status)}>
          {labelFor(status)}
        </button>
      ))}
    </div>
  );
}

function OrdersInner() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status") ?? undefined;
  const { isMember, isLoading: memberLoading } = useMembership();
  const {
    orders,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useOrders(status);
  const { t, href, locale, formatDate, formatNumber } = useI18n();

  if (memberLoading) {
    return (
      <div className="page-container max-w-3xl py-10">
        <Skeleton className="mb-6 h-10 w-48 bg-card" />
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-24 w-full rounded-2xl bg-card" />
          ))}
        </div>
      </div>
    );
  }

  if (!isMember) {
    return (
      <div className="page-container max-w-3xl py-12 text-center">
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-14 text-card-foreground">
          <p className="text-lg font-bold">{t("ordersLoginTitle")}</p>
          <p className="mt-2 mb-7 text-sm leading-7 text-ink-secondary">{t("ordersLoginDesc")}</p>
          <Link href={href(`/login?next=${encodeURIComponent(href("/orders"))}`)} className="btn-primary">
            {t("ordersLoginCta")}
          </Link>
        </div>
      </div>
    );
  }

  const hasOrders = orders.length > 0;

  return (
    <div className="page-container max-w-3xl py-8 md:py-12">
      <h1 className="mb-8 font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-5xl">
        {t("ordersTitle")}
      </h1>

      <Suspense fallback={<Skeleton className="mb-6 h-8 w-full max-w-md bg-card" />}>
        <StatusFilters />
      </Suspense>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-24 w-full rounded-2xl bg-card" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-14 text-center text-card-foreground">
          <p className="text-lg font-bold">{t("ordersLoadErrorTitle")}</p>
          <p className="mt-2 mb-7 text-sm leading-7 text-ink-secondary">{t("ordersLoadErrorDesc")}</p>
          <Button onClick={() => refetch()}>{t("retry")}</Button>
        </div>
      ) : !hasOrders ? (
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-14 text-center text-card-foreground">
          <p className="text-lg font-bold">
            {status ? t("ordersEmptyFilteredTitle") : t("ordersEmptyTitle")}
          </p>
          <p className="mt-2 mb-7 text-sm leading-7 text-ink-secondary">
            {status ? t("ordersEmptyFilteredDesc") : t("ordersEmptyDesc")}
          </p>
          <Link href={href("/products")} className="btn-secondary">{t("ordersGoShop")}</Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {orders.map((order) => {
              const total = formatBackendAmount(order.total_amount, locale);
              return (
                <Link
                  key={order.token}
                  href={href(`/orders/${order.token}`)}
                  className="block rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground transition-colors hover:border-line"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-base font-bold">
                        {t("ordersNumber", { number: order.order_number })}
                      </span>
                      <OrderStatusBadge status={order.status} />
                      <ShippingStatusBadge status={order.shipping_status} />
                    </div>
                    <span className="text-sm font-bold" dir="ltr">
                      {total ?? t("priceUnavailable")}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
                    <span>{formatDate(order.created_at)}</span>
                    <span>{t("ordersItemCount", { count: formatNumber(order.items_count) })}</span>
                  </div>
                </Link>
              );
            })}
          </div>

          {hasNextPage ? (
            <div className="mt-8 text-center">
              <Button
                type="button"
                variant="outline"
                disabled={isFetchingNextPage}
                onClick={() => fetchNextPage()}
                className="rounded-full px-8"
              >
                {isFetchingNextPage ? t("ordersLoadingMore") : t("ordersLoadMore")}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

export default function OrdersContent() {
  return (
    <>
      <Navbar variant="default" />
      <main id="main-content" className="min-h-[70vh] bg-background pb-24 text-ink md:pb-0">
        <Suspense
          fallback={
            <div className="page-container max-w-3xl py-10">
              <Skeleton className="mb-6 h-10 w-48 bg-card" />
              <Skeleton className="h-24 w-full rounded-2xl bg-card" />
            </div>
          }
        >
          <OrdersInner />
        </Suspense>
      </main>
      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
