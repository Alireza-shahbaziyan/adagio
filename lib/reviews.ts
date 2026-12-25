import { z } from "zod";

import type { MessageKey } from "@/lib/i18n/messages";
import type { TranslationVars } from "@/lib/i18n/translate";
import type { Review, ReviewTarget, ReviewWritePayload } from "@/types/reviews";

/** The backend accepts at most 560 characters of review text. */
export const MAX_REVIEW_COMMENT_LENGTH = 560;

type Translate = (key: MessageKey, vars?: TranslationVars) => string;

export function reviewRatingRule(t: Translate) {
  return z
    .number()
    .min(1, t("reviewsRatingRequired"))
    .max(5, t("reviewsRatingRequired"));
}

export function reviewCommentRule(t: Translate) {
  return z
    .string()
    .max(
      MAX_REVIEW_COMMENT_LENGTH,
      t("reviewsCommentTooLong", { max: MAX_REVIEW_COMMENT_LENGTH }),
    )
    .refine((value) => value.trim().length > 0, t("reviewsCommentRequired"));
}

/** Shared review form validation: rating 1–5 and a bounded, non-empty comment. */
export function buildReviewSchema(t: Translate) {
  return z.object({
    rating: reviewRatingRule(t),
    comment: reviewCommentRule(t),
  });
}

export type ReviewFormValues = z.infer<ReturnType<typeof buildReviewSchema>>;

/**
 * Builds the create payload for a review target. Exactly one of `product` /
 * `post` is sent — the backend rejects both or neither.
 */
export function buildReviewWritePayload(
  target: ReviewTarget,
  values: ReviewFormValues,
): ReviewWritePayload {
  const base = { rating: values.rating, comment: values.comment.trim() };
  return target.type === "product"
    ? { ...base, product: target.slug }
    : { ...base, post: target.slug };
}

/** The `GET /api/reviews/` filter matching a review target. */
export function reviewTargetFilter(
  target: ReviewTarget,
): { product: string } | { post: string } {
  return target.type === "product"
    ? { product: target.slug }
    : { post: target.slug };
}

/** Public URL of the content a review belongs to. */
export function reviewTargetHref(
  target: ReviewTarget,
  href: (path: string) => string,
): string {
  return href(
    target.type === "product"
      ? `/products/${target.slug}`
      : `/blog/${target.slug}`,
  );
}

/** Normalizes a review's association (exactly one of product/post is set). */
export function targetOfReview(
  review: Review,
): ({ type: "product" | "post"; slug: string; title: string }) | null {
  if (review.product) {
    return { type: "product", slug: review.product.slug, title: review.product.title };
  }
  if (review.post) {
    return { type: "post", slug: review.post.slug, title: review.post.title };
  }
  return null;
}

/** Finds the given user's own review in a review listing. */
export function findOwnReview(
  reviews: Review[],
  userId: number | null | undefined,
): Review | undefined {
  if (userId == null) return undefined;
  return reviews.find((review) => review.user?.id === userId);
}

/** Approved reviews only — unapproved reviews never enter public carousels. */
export function approvedReviews(reviews: Review[]): Review[] {
  return reviews.filter((review) => review.status === "approved");
}

/**
 * Privacy-preserving reviewer label from the backend phone number
 * (e.g. `0912***4321`). Returns an empty string when no phone is provided.
 */
export function maskReviewerPhone(phone: string | undefined | null): string {
  const trimmed = phone?.trim() ?? "";
  if (trimmed.length < 7) return trimmed;
  return `${trimmed.slice(0, 4)}***${trimmed.slice(-4)}`;
}
