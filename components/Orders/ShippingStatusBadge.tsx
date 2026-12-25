import { useI18n } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/messages";
import type { ShippingStatus } from "@/types/checkout";

const STATUS_CONFIG: Record<
  ShippingStatus,
  { labelKey: MessageKey; className: string }
> = {
  pending: {
    labelKey: "ordersShippingStatusPending",
    className: "bg-warning-surface text-warning-surface-foreground",
  },
  processing: {
    labelKey: "ordersShippingStatusProcessing",
    className: "bg-info-surface text-info-surface-foreground",
  },
  shipped: {
    labelKey: "ordersShippingStatusShipped",
    className: "bg-info-surface text-info-surface-foreground",
  },
  delivered: {
    labelKey: "ordersShippingStatusDelivered",
    className: "bg-success-surface text-success-surface-foreground",
  },
  returned: {
    labelKey: "ordersShippingStatusReturned",
    className: "bg-danger-surface text-danger-surface-foreground",
  },
};

export default function ShippingStatusBadge({
  status,
}: {
  status: ShippingStatus;
}) {
  const { t } = useI18n();
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${
        config?.className ?? "border border-line-subtle bg-card text-card-foreground"
      }`}
    >
      {t(config?.labelKey ?? "ordersShippingStatusUnknown")}
    </span>
  );
}
