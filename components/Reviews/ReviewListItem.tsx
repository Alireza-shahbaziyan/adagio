"use client";

import { useState } from "react";
import Link from "next/link";
import { Newspaper, Package, Pencil, Trash2 } from "lucide-react";

import ReviewStatusBadge from "@/components/Reviews/ReviewStatusBadge";
import StarRating from "@/components/Reviews/StarRating";
import { Button } from "@/components/ui/button";
import { useDeleteReview } from "@/hooks/useReviews";
import { useAppState } from "@/lib/app-state";
import { useI18n } from "@/lib/i18n/client";
import { reviewTargetHref, targetOfReview } from "@/lib/reviews";
import type { Review } from "@/types/reviews";

/**
 * A review row in the user dashboard: the associated product or blog post
 * (clearly distinguished and linked), rating, comment, date, moderation
 * status, and the user's edit/delete actions.
 */
export default function ReviewListItem({
  review,
  onEdit,
}: {
  review: Review;
  onEdit: (review: Review) => void;
}) {
  const { t, href, formatDate } = useI18n();
  const { showToast } = useAppState();
  const deleteReview = useDeleteReview();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const target = targetOfReview(review);
  const isPost = target?.type === "post";

  function handleDelete() {
    if (deleteReview.isPending) return;
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }
    deleteReview.mutate(review.id, {
      onSuccess: () => {
        showToast(t("reviewsDeletedToast"));
        setConfirmingDelete(false);
      },
      onError: (error) => {
        showToast(
          error instanceof Error && error.message ? error.message : t("reviewsDeleteError"),
        );
        setConfirmingDelete(false);
      },
    });
  }

  return (
    <article className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-6">
      <div className="flex items-start gap-4">
        <div
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line-subtle bg-background text-ink-secondary"
        >
          {isPost ? <Newspaper size={20} /> : <Package size={20} />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-line-subtle px-2.5 py-0.5 text-[11px] text-ink-secondary">
              {isPost ? t("reviewsTypePost") : t("reviewsTypeProduct")}
            </span>
            <ReviewStatusBadge status={review.status} />
          </div>

          {target ? (
            <Link
              href={reviewTargetHref(target, href)}
              className="mt-1.5 block truncate text-base font-bold transition-colors hover:text-link"
            >
              {target.title}
            </Link>
          ) : null}

          <div className="mt-2">
            <StarRating value={review.rating} />
          </div>

          <p className="mt-2 line-clamp-2 whitespace-pre-line text-sm leading-7 text-ink-secondary">
            {review.comment}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <time dateTime={review.created_at} className="text-xs text-ink-secondary">
              {formatDate(review.created_at)}
            </time>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onEdit(review)}
                disabled={deleteReview.isPending}
                className="h-9 rounded-full px-4 text-xs"
              >
                <Pencil size={14} aria-hidden="true" />
                {t("reviewsEdit")}
              </Button>
              <Button
                type="button"
                variant={confirmingDelete ? "destructive" : "outline"}
                size="sm"
                onClick={handleDelete}
                disabled={deleteReview.isPending}
                className="h-9 rounded-full px-4 text-xs"
              >
                <Trash2 size={14} aria-hidden="true" />
                {deleteReview.isPending
                  ? t("reviewsDeleting")
                  : confirmingDelete
                    ? t("reviewsDeleteConfirm")
                    : t("reviewsDelete")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
