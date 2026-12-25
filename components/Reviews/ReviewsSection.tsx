"use client";

import ReviewCarousel from "@/components/Reviews/ReviewCarousel";
import ReviewForm from "@/components/Reviews/ReviewForm";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useContentReviews } from "@/hooks/useReviews";
import { useI18n } from "@/lib/i18n/client";
import { approvedReviews } from "@/lib/reviews";
import type { ReviewTarget } from "@/types/reviews";

function ReviewsSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {[0, 1].map((item) => (
        <Skeleton key={item} className="h-44 w-full rounded-2xl bg-card" />
      ))}
    </div>
  );
}

/**
 * Reviews and comments section for product and blog post pages: the public
 * coverflow carousel (approved reviews only) with the submission area below.
 */
export default function ReviewsSection({
  target,
  title,
  allowComments = true,
}: {
  target: ReviewTarget;
  title: string;
  allowComments?: boolean;
}) {
  const { t, formatNumber } = useI18n();
  const {
    reviews,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useContentReviews(target);

  const approved = approvedReviews(reviews);

  return (
    <section aria-labelledby="reviews-title" className="mt-14 md:mt-20">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2
          id="reviews-title"
          className="font-display text-2xl font-semibold leading-tight tracking-tight text-ink md:text-3xl"
        >
          {t("productReviewsTitle")}
        </h2>
        {!isLoading && !isError && approved.length > 0 ? (
          <span className="text-sm text-ink-secondary">
            {t("productReviewsCount", { count: formatNumber(approved.length) })}
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <ReviewsSkeleton />
      ) : isError ? (
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-12 text-center text-card-foreground">
          <p className="text-lg font-bold">{t("reviewsLoadErrorTitle")}</p>
          <p className="mt-2 mb-7 text-sm leading-7 text-ink-secondary">
            {t("reviewsLoadErrorDesc")}
          </p>
          <Button type="button" onClick={() => refetch()} className="rounded-full px-7">
            {t("retry")}
          </Button>
        </div>
      ) : approved.length === 0 ? (
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-12 text-center text-card-foreground">
          <p className="text-lg font-bold">{t("productReviewsEmptyTitle")}</p>
          <p className="mt-2 text-sm leading-7 text-ink-secondary">
            {t("productReviewsEmptyDesc")}
          </p>
        </div>
      ) : (
        <>
          <ReviewCarousel reviews={approved} />
          {hasNextPage ? (
            <div className="mt-4 text-center">
              <Button
                type="button"
                variant="outline"
                disabled={isFetchingNextPage}
                onClick={() => fetchNextPage()}
                className="rounded-full px-8"
              >
                {isFetchingNextPage ? t("reviewsLoadingMore") : t("reviewsLoadMore")}
              </Button>
            </div>
          ) : null}
        </>
      )}

      <div className="mt-10">
        {allowComments ? (
          <ReviewForm target={target} targetTitle={title} />
        ) : (
          <div className="rounded-2xl border border-line-subtle bg-card px-6 py-8 text-center text-card-foreground">
            <p className="text-sm font-bold">{t("reviewsClosedTitle")}</p>
            <p className="mt-2 text-xs leading-6 text-ink-secondary">
              {t("reviewsClosedDesc")}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
