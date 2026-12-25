import { PaginatedResponse } from "./response";

export type ReviewStatus = "pending" | "approved" | "rejected";

export interface ReviewUser {
  id: number;
  phone: string;
}

export interface ReviewProduct {
  id: number;
  title: string;
  slug: string;
}

/** Blog post target of a review — same shape as `ReviewProduct`. */
export interface ReviewPost {
  id: number;
  title: string;
  slug: string;
}

/**
 * Backend `ReviewRead`: a review of either a product or a blog post —
 * exactly one of `product` / `post` is set, the other is null.
 */
export interface Review {
  id: number;
  user: ReviewUser;
  product: ReviewProduct | null;
  post: ReviewPost | null;
  rating: number;
  comment: string;
  status: ReviewStatus;
  status_display: string;
  created_at: string;
  updated_at: string;
}

/** A review's associated content. */
export type ReviewTarget =
  | { type: "product"; slug: string }
  | { type: "post"; slug: string };

/**
 * Backend `ReviewWrite`: provide exactly one of `product` or `post`.
 * Post reviews are only accepted for published posts with comments enabled.
 */
export interface ReviewWritePayload {
  product?: string | null;
  post?: string | null;
  rating: number;
  comment: string;
}

/** Backend `PatchedReviewWrite`: every field optional. */
export type ReviewPatchPayload = Partial<ReviewWritePayload>;

/** Filters documented for `GET /api/reviews/`. */
export interface ReviewFilters {
  page?: number;
  product?: string;
  post?: string;
  user?: number;
}

export type ReviewsResponse = PaginatedResponse<Review>;
