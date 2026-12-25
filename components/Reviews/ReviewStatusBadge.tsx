"use client";

import { useI18n } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/messages";
import type { ReviewStatus } from "@/types/reviews";

const STATUS_CONFIG: Record<
  ReviewStatus,
  { labelKey: MessageKey; className: string }
> = {
  pending: {
    labelKey: "reviewsStatusPending",
    className: "bg-warning-surface text-warning-surface-foreground",
  },
  approved: {
    labelKey: "reviewsStatusApproved",
    className: "bg-success-surface text-success-surface-foreground",
  },
  rejected: {
    labelKey: "reviewsStatusRejected",
    className: "bg-danger-surface text-danger-surface-foreground",
  },
};

/** Localized moderation-status pill for a review. */
export default function ReviewStatusBadge({
  status,
}: {
  status: ReviewStatus;
}) {
  const { t } = useI18n();
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${config.className}`}
    >
      {t(config.labelKey)}
    </span>
  );
}
