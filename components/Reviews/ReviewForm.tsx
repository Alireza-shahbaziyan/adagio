"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import ReviewConfirmDialog from "@/components/Reviews/ReviewConfirmDialog";
import ReviewFormFields from "@/components/Reviews/ReviewFormFields";
import ReviewOwnCard from "@/components/Reviews/ReviewOwnCard";
import { reviewApiFieldErrors, reviewApiMessage } from "@/components/Reviews/reviewErrors";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMembership } from "@/hooks/useMembership";
import { useCreateReview, useMyReviewFor, useUpdateReview } from "@/hooks/useReviews";
import { useAppState } from "@/lib/app-state";
import { useI18n } from "@/lib/i18n/client";
import {
  buildReviewSchema,
  buildReviewWritePayload,
  reviewTargetHref,
  type ReviewFormValues,
} from "@/lib/reviews";
import type { ReviewTarget } from "@/types/reviews";

/**
 * Review submission area for a product or blog post page. One review per user
 * per target: an existing review is shown with an edit option instead of a
 * second form, and the request is only sent from the confirmation modal.
 */
export default function ReviewForm({
  target,
  targetTitle,
}: {
  target: ReviewTarget;
  targetTitle: string;
}) {
  const { t, href } = useI18n();
  const { showToast } = useAppState();
  const { isMember, isLoading: memberLoading } = useMembership();
  const { myReview, isLoading: reviewLoading } = useMyReviewFor(target);
  const createReview = useCreateReview();
  const updateReview = useUpdateReview();

  const [mode, setMode] = useState<"view" | "edit">("view");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<ReviewFormValues | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const isPending = createReview.isPending || updateReview.isPending;
  const reviewSchema = useMemo(() => buildReviewSchema(t), [t]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0, comment: "" },
  });
  const rating = watch("rating");
  const commentLength = watch("comment")?.length ?? 0;

  // Prefill for editing whenever the user's review changes.
  useEffect(() => {
    if (myReview && mode === "edit") {
      reset({ rating: myReview.rating, comment: myReview.comment });
    }
    if (!myReview) setMode("view");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myReview?.id, mode]);

  if (memberLoading || reviewLoading) {
    return <Skeleton className="h-40 w-full rounded-2xl bg-card" />;
  }

  if (!isMember) {
    return (
      <div className="rounded-2xl border border-line-subtle bg-card px-6 py-10 text-center text-card-foreground">
        <p className="text-lg font-bold">{t("reviewsLoginTitle")}</p>
        <p className="mx-auto mt-2 mb-7 max-w-md text-sm leading-7 text-ink-secondary">
          {t("reviewsLoginDesc")}
        </p>
        <Link
          href={href(`/login?next=${encodeURIComponent(reviewTargetHref(target, href))}`)}
          className="btn-primary"
        >
          {t("reviewsLoginCta")}
        </Link>
      </div>
    );
  }

  const onSubmit = handleSubmit((values) => {
    if (isPending) return;
    clearErrors("root.server");
    setPendingValues({ rating: values.rating, comment: values.comment.trim() });
    setSubmissionError(null);
    setConfirmOpen(true);
  });

  function handleConfirmSubmit() {
    if (!pendingValues || isPending) return;
    clearErrors("root.server");

    const onSuccess = () => {
      showToast(t(myReview ? "reviewsUpdatedToast" : "reviewsCreatedToast"));
      setConfirmOpen(false);
      setPendingValues(null);
      setMode("view");
    };
    const onError = (error: unknown) => {
      const message = reviewApiMessage(error, t);
      setSubmissionError(message);
      showToast(message);
      for (const { field, message: fieldMessage } of reviewApiFieldErrors(error)) {
        setError(field === "rating" || field === "comment" ? field : "root.server", {
          type: "server",
          message: fieldMessage,
        });
      }
    };

    if (myReview) {
      updateReview.mutate(
        { id: myReview.id, payload: { rating: pendingValues.rating, comment: pendingValues.comment } },
        { onSuccess, onError },
      );
      return;
    }
    createReview.mutate(buildReviewWritePayload(target, pendingValues), { onSuccess, onError });
  }

  return (
    <>
      {myReview && mode === "view" ? (
        <ReviewOwnCard review={myReview} onEdit={() => setMode("edit")} />
      ) : (
        <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-7">
          <h3 className="mb-1 text-lg font-bold">
            {myReview ? t("reviewsEditTitle") : t("reviewsAddTitle")}
          </h3>
          <p className="mb-5 text-sm leading-7 text-ink-secondary">
            {t("reviewsFormForProduct", { title: targetTitle })}
          </p>

          <ReviewFormFields
            errors={{ rating: errors.rating?.message, comment: errors.comment?.message }}
            rating={rating}
            onRatingChange={(value) => setValue("rating", value, { shouldDirty: true, shouldValidate: true })}
            commentProps={register("comment")}
            commentLength={commentLength}
            commentId={`review-comment-${target.type}-${target.slug}`}
            disabled={isPending}
          />

          {errors.root?.server?.message && (
            <p role="alert" className="feedback-error mt-4 rounded-xl px-4 py-3 text-sm">
              {errors.root.server.message}
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
            <Button type="submit" disabled={isPending} className="h-11 flex-1 rounded-full text-sm font-bold">
              {t(myReview ? "reviewsSave" : "reviewsSubmit")}
            </Button>
            {myReview ? (
              <Button type="button" variant="outline" disabled={isPending} onClick={() => setMode("view")} className="h-11 flex-1 rounded-full text-sm">
                {t("cancel")}
              </Button>
            ) : null}
          </div>
        </form>
      )}

      <ReviewConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        onConfirm={handleConfirmSubmit}
        isPending={isPending}
        error={submissionError}
      />
    </>
  );
}
