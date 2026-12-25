"use client";

import { useI18n } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/messages";
import type { OrderStatus } from "@/types/checkout";

const STATUS_CONFIG: Record<
  OrderStatus,
  { labelKey: MessageKey; className: string }
> = {
  pending_payment: {
    labelKey: "ordersStatusPendingPayment",
    className: "bg-warning-surface text-warning-surface-foreground",
  },
  paid: {
    labelKey: "ordersStatusPaid",
    className: "bg-success-surface text-success-surface-foreground",
  },
  cancelled: {
    labelKey: "ordersStatusCancelled",
    className: "bg-danger-surface text-danger-surface-foreground",
  },
  expired: {
    labelKey: "ordersStatusExpired",
    className: "bg-danger-surface text-danger-surface-foreground",
  },
  processing: {
    labelKey: "ordersStatusProcessing",
    className: "bg-info-surface text-info-surface-foreground",
  },
  refunded: {
    labelKey: "ordersStatusRefunded",
    className: "border border-line-subtle bg-card text-card-foreground",
  },
};

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useI18n();
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${
        config?.className ?? "border border-line-subtle bg-card text-card-foreground"
      }`}
    >
      {t(config?.labelKey ?? "ordersStatusUnknown")}
    </span>
  );
}
