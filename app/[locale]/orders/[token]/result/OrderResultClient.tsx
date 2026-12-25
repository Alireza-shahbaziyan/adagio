"use client";

import Link from "next/link";
import { Check, X } from "lucide-react";

import { useOrder } from "@/lib/checkout";
import OrderStatusBadge from "@/components/Orders/OrderStatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n/client";
import { formatBackendAmount } from "@/lib/price";

export default function OrderResultClient({
  token,
  initialStatus,
}: {
  token: string;
  initialStatus: "success" | "failed";
}) {
  const { data: order, isLoading, isError } = useOrder(token);
  const { locale, t, href, formatDate } = useI18n();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-20 pt-10">
        <Skeleton className="mb-8 h-10 w-52 rounded-lg bg-card" />
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-24 w-full rounded-2xl bg-card" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-20 pt-10 text-center">
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-14 text-card-foreground">
          <p className="text-lg font-bold">{t("paymentLoadErrorTitle")}</p>
          <p className="mt-2 mb-7 text-sm leading-7 text-ink-secondary">{t("paymentLoadErrorDesc")}</p>
          <Link href={href("/orders")} className="btn-secondary">{t("paymentMyOrders")}</Link>
        </div>
      </div>
    );
  }

  const isPaid = order.status === "paid";
  const isPendingPayment = order.status === "pending_payment";
  const isCancelled = order.status === "cancelled";
  const isExpired = order.status === "expired";
  const showSuccessUI = isPaid;
  const showFailedUI =
    isCancelled || isExpired || (isPendingPayment && initialStatus === "failed");
  const total = formatBackendAmount(order.total_amount, locale);

  return (
    <div className="mx-auto max-w-3xl px-5 pb-20 pt-8 md:pt-12">
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl">
          {t("ordersNumber", { number: order.order_number })}
        </h1>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="rounded-2xl border border-line-subtle bg-card p-6 text-center text-card-foreground md:p-8">
        <div
          className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full ${
            showSuccessUI
              ? "bg-success-surface text-success-surface-foreground"
              : "bg-danger-surface text-danger-surface-foreground"
          }`}
        >
          {showSuccessUI ? (
            <Check size={34} aria-hidden="true" />
          ) : (
            <X size={34} aria-hidden="true" />
          )}
        </div>

        <h2 className="font-display text-3xl font-semibold leading-tight text-ink md:text-4xl">
          {showSuccessUI ? t("paymentSuccessTitle") : t("paymentFailedTitle")}
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-ink-secondary">
          {showSuccessUI ? t("paymentSuccessDesc") : t("paymentFailedDesc")}
        </p>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-line-subtle bg-background px-4 py-2 text-xs text-ink-secondary">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${showSuccessUI ? "bg-success-surface" : "bg-danger-surface"}`}
          />
          {t("paymentStatusLabel", {
            status: showSuccessUI ? t("paymentStatusSuccess") : t("paymentStatusFailed"),
          })}
        </div>

        {showFailedUI ? (
          <p className="mx-auto mt-4 max-w-lg text-xs leading-6 text-ink-secondary">
            {t("paymentFailedRefundNote")}
          </p>
        ) : null}

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href={href(`/orders/${order.token}`)} className="btn-primary">
            {showSuccessUI ? t("paymentViewOrder") : t("paymentRetry")}
          </Link>
          <Link href={href("/orders")} className="btn-secondary">
            {t("paymentMyOrders")}
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-6">
        <h2 className="mb-3 text-sm font-bold">{t("ordersSummaryTitle")}</h2>
        <div className="flex flex-col gap-2 text-sm text-ink-secondary">
          <div className="flex justify-between gap-3">
            <span>{t("ordersTotal")}</span>
            <span className="font-bold text-card-foreground" dir="ltr">
              {total ?? t("priceUnavailable")}
            </span>
          </div>
          <div className="flex justify-between gap-3">
            <span>{t("ordersCreatedAt")}</span>
            <span>{formatDate(order.created_at)}</span>
          </div>
          {order.paid_at ? (
            <div className="flex justify-between gap-3">
              <span>{t("ordersPaidAt")}</span>
              <span>{formatDate(order.paid_at)}</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
