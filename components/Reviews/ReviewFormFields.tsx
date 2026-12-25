"use client";

import RatingInput from "@/components/Reviews/RatingInput";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n/client";
import { MAX_REVIEW_COMMENT_LENGTH } from "@/lib/reviews";

export interface ReviewFieldErrors {
  rating?: string | undefined;
  comment?: string | undefined;
}

/**
 * Shared review form fields: the compact star rating selector and the
 * comment textarea with its live remaining-character counter. Form-library
 * agnostic — callers spread their own comment field registration.
 */
export default function ReviewFormFields({
  errors,
  rating,
  onRatingChange,
  commentProps,
  commentLength,
  commentId,
  disabled = false,
}: {
  errors: ReviewFieldErrors;
  rating: number;
  onRatingChange: (value: number) => void;
  commentProps?: React.TextareaHTMLAttributes<HTMLTextAreaElement>;
  commentLength: number;
  commentId: string;
  disabled?: boolean;
}) {
  const { t, formatNumber } = useI18n();
  const remaining = MAX_REVIEW_COMMENT_LENGTH - commentLength;

  return (
    <FieldGroup>
      <Field data-invalid={Boolean(errors.rating)}>
        <FieldLabel>{t("reviewsRatingLabel")}</FieldLabel>
        <RatingInput
          value={rating}
          onChange={onRatingChange}
          disabled={disabled}
          invalid={Boolean(errors.rating)}
        />
        <FieldDescription>{t("reviewsRatingHint")}</FieldDescription>
        {errors.rating ? <FieldError>{errors.rating}</FieldError> : null}
      </Field>

      <Field data-invalid={Boolean(errors.comment)}>
        <FieldLabel htmlFor={commentId}>{t("reviewsCommentLabel")}</FieldLabel>
        <Textarea
          id={commentId}
          rows={5}
          placeholder={t("reviewsCommentPlaceholder")}
          aria-invalid={Boolean(errors.comment)}
          disabled={disabled}
          {...commentProps}
        />
        <FieldDescription>
          {t("reviewsCommentRemaining", {
            remaining: formatNumber(Math.max(0, remaining)),
          })}
        </FieldDescription>
        {errors.comment ? <FieldError>{errors.comment}</FieldError> : null}
      </Field>
    </FieldGroup>
  );
}
