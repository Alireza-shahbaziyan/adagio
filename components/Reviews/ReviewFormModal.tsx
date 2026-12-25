"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { type PickedProduct } from "@/components/Reviews/ProductPicker";
import ReviewConfirmDialog from "@/components/Reviews/ReviewConfirmDialog";
import ReviewFormFields from "@/components/Reviews/ReviewFormFields";
import ReviewProductField from "@/components/Reviews/ReviewProductField";
import { reviewApiFieldErrors, reviewApiMessage } from "@/components/Reviews/reviewErrors";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useCreateReview, useMyReviews, useUpdateReview } from "@/hooks/useReviews";
import { useAppState } from "@/lib/app-state";
import { useI18n } from "@/lib/i18n/client";
import { buildReviewSchema, targetOfReview } from "@/lib/reviews";
import type { Review } from "@/types/reviews";

type ModalValues = { product: string; rating: number; comment: string };

/**
 * Dashboard review create/edit modal: the API is only called after explicit
 * confirmation in the confirmation modal.
 */
export default function ReviewFormModal({
  open,
  mode,
  review,
  onOpenChange,
}: {
  open: boolean;
  mode: "create" | "edit";
  review?: Review;
  onOpenChange: (open: boolean) => void;
}) {
  const { t, direction } = useI18n();
  const { showToast } = useAppState();
  const createReview = useCreateReview();
  const updateReview = useUpdateReview();
  const { myReviews } = useMyReviews();

  const [pickedProduct, setPickedProduct] = useState<PickedProduct | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<ModalValues | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const isPending = createReview.isPending || updateReview.isPending;
  const fixedTarget = review ? targetOfReview(review) : null;

  const modalSchema = useMemo(
    () => buildReviewSchema(t).extend({ product: z.string().min(1, t("reviewsProductRequired")) }),
    [t],
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm<ModalValues>({
    resolver: zodResolver(modalSchema),
    defaultValues: {
      product: review?.product?.slug ?? "",
      rating: review?.rating ?? 0,
      comment: review?.comment ?? "",
    },
  });

  const rating = watch("rating");
  const commentLength = watch("comment")?.length ?? 0;

  // Reset each time the modal opens so nothing leaks between submissions.
  useEffect(() => {
    if (!open) return;
    reset({
      product: review?.product?.slug ?? "",
      rating: review?.rating ?? 0,
      comment: review?.comment ?? "",
    });
    setPickedProduct(
      review?.product ? { slug: review.product.slug, title: review.product.title } : null,
    );
    setConfirmOpen(false);
    setSubmissionError(null);
    clearErrors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, review?.id, mode]);

  const onSubmit = handleSubmit((values) => {
    if (isPending) return;
    clearErrors("root.server");

    // One review per product and per post — surface the duplicate early.
    if (
      mode === "create" &&
      myReviews.some((item) => targetOfReview(item)?.slug === values.product)
    ) {
      setError("product", { type: "server", message: t("reviewsDuplicateError") });
      return;
    }

    setPendingPayload({
      product: values.product,
      rating: values.rating,
      comment: values.comment.trim(),
    });
    setSubmissionError(null);
    setConfirmOpen(true);
  });

  function handleConfirmSubmit() {
    if (!pendingPayload || isPending) return;
    clearErrors("root.server");

    const onSuccess = () => {
      showToast(mode === "edit" ? t("reviewsUpdatedToast") : t("reviewsCreatedToast"));
      setConfirmOpen(false);
      setPendingPayload(null);
      onOpenChange(false);
    };
    const onError = (error: unknown) => {
      const message = reviewApiMessage(error, t);
      setSubmissionError(message);
      showToast(message);
      for (const { field, message: fieldMessage } of reviewApiFieldErrors(error)) {
        setError(field === "product" || field === "rating" || field === "comment" ? field : "root.server", {
          type: "server",
          message: fieldMessage,
        });
      }
    };

    if (mode === "edit" && review) {
      updateReview.mutate(
        {
          id: review.id,
          payload: { rating: pendingPayload.rating, comment: pendingPayload.comment },
        },
        { onSuccess, onError },
      );
      return;
    }
    createReview.mutate(
      { product: pendingPayload.product, rating: pendingPayload.rating, comment: pendingPayload.comment },
      { onSuccess, onError },
    );
  }

  return (
    <>
      <Dialog
        open={open && !confirmOpen}
        onOpenChange={(next) => { if (!isPending) onOpenChange(next); }}
      >
        <DialogContent dir={direction} closeLabel={t("close")} className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <h2 className="font-display text-2xl font-semibold text-popover-foreground">
            {mode === "edit" ? t("reviewsEditTitle") : t("reviewsAddTitle")}
          </h2>

          <form onSubmit={onSubmit} noValidate className="mt-4">
            <ReviewProductField
              pickedProduct={pickedProduct}
              onPick={(product) => {
                setPickedProduct(product);
                setValue("product", product?.slug ?? "", { shouldDirty: true, shouldValidate: true });
              }}
              readOnlyTitle={mode === "edit" && fixedTarget ? fixedTarget.title : undefined}
              invalid={Boolean(errors.product)}
              errorMessage={errors.product?.message}
              disabled={isPending}
            />

            <div className="mt-5">
              <ReviewFormFields
                errors={{ rating: errors.rating?.message, comment: errors.comment?.message }}
                rating={rating}
                onRatingChange={(value) => setValue("rating", value, { shouldDirty: true, shouldValidate: true })}
                commentProps={register("comment")}
                commentLength={commentLength}
                commentId="review-comment-modal"
                disabled={isPending}
              />
            </div>

            {errors.root?.server?.message && (
              <p role="alert" className="feedback-error mt-4 rounded-xl px-4 py-3 text-sm">
                {errors.root.server.message}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <Button type="submit" disabled={isPending} className="h-11 flex-1 rounded-full text-sm font-bold">
                {mode === "edit" ? t("reviewsSave") : t("reviewsSubmit")}
              </Button>
              <Button type="button" variant="outline" disabled={isPending} onClick={() => onOpenChange(false)} className="h-11 flex-1 rounded-full text-sm">
                {t("cancel")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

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
