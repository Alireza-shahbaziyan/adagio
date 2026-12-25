"use client";

import { Pencil } from "lucide-react";

import ReviewStatusBadge from "@/components/Reviews/ReviewStatusBadge";
import StarRating from "@/components/Reviews/StarRating";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";
import type { Review } from "@/types/reviews";

/**
 * The signed-in user's existing review with its moderation status and the
 * edit action — shown instead of a second submission form.
 */
export default function ReviewOwnCard({
  review,
  onEdit,
}: {
  review: Review;
  onEdit: () => void;
}) {
  const { t, formatDate } = useI18n();

  return (
    <div className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold">{t("reviewsYourReviewTitle")}</h3>
        <ReviewStatusBadge status={review.status} />
      </div>
      <div className="mt-3 flex items-center gap-3">
        <StarRating value={review.rating} />
        <span className="text-xs text-ink-secondary">{formatDate(review.created_at)}</span>
      </div>
      <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-secondary">
        {review.comment}
      </p>
      <p className="mt-3 text-xs leading-6 text-ink-secondary">{t("reviewsPendingNote")}</p>
      <Button
        type="button"
        variant="outline"
        onClick={onEdit}
        className="mt-5 h-10 rounded-full px-5 text-xs"
      >
        <Pencil size={14} aria-hidden="true" />
        {t("reviewsEdit")}
      </Button>
    </div>
  );
}
