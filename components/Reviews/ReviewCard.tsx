"use client";

import { useState } from "react";

import ReviewStatusBadge from "@/components/Reviews/ReviewStatusBadge";
import StarRating from "@/components/Reviews/StarRating";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/Profile/UserAvatar";
import { useI18n } from "@/lib/i18n/client";
import { maskReviewerPhone } from "@/lib/reviews";
import { cn } from "@/lib/utils";
import type { Review } from "@/types/reviews";

/**
 * Review card for the public coverflow carousel: reviewer avatar (with the
 * built-in default fallback), display name, star rating, truncated comment
 * with an expand toggle, and the submission date.
 */
export default function ReviewCard({
  review,
  showStatus = false,
}: {
  review: Review;
  /** Status is only appropriate where moderation state matters (own/dashboard). */
  showStatus?: boolean;
}) {
  const { t, formatDate } = useI18n();
  const [expanded, setExpanded] = useState(false);

  const reviewerName = maskReviewerPhone(review.user?.phone);
  const hasLongComment = review.comment.length > 160;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line-subtle bg-card p-6 text-card-foreground">
      <header className="flex items-center gap-3">
        <UserAvatar user={{ full_name: reviewerName, avatar: null }} size={44} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold" dir="ltr">
            {reviewerName || t("reviewsAnonymous")}
          </p>
          <div className="mt-1">
            <StarRating value={review.rating} size={13} />
          </div>
        </div>
        {showStatus ? <ReviewStatusBadge status={review.status} /> : null}
      </header>

      <p
        className={cn(
          "mt-4 flex-1 whitespace-pre-line text-sm leading-7 text-ink-secondary",
          !expanded && hasLongComment && "line-clamp-4",
        )}
      >
        {review.comment}
      </p>

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <time dateTime={review.created_at} className="text-xs text-ink-secondary">
          {formatDate(review.created_at)}
        </time>
        {hasLongComment ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setExpanded((current) => !current)}
            aria-expanded={expanded}
            className="h-8 rounded-full px-3 text-xs text-link"
          >
            {expanded ? t("reviewsShowLess") : t("reviewsReadMore")}
          </Button>
        ) : null}
      </footer>
    </article>
  );
}
