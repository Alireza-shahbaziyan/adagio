import { apiRequest } from "@/lib/api-client";
import type { Locale } from "@/lib/i18n/config";
import type {
  Review,
  ReviewFilters,
  ReviewPatchPayload,
  ReviewWritePayload,
  ReviewsResponse,
} from "@/types/reviews";

/**
 * Appends the backend's documented `lang` query parameter so localized text
 * fields are resolved in the language the user selected.
 */
function withLang(path: string, locale: Locale): string {
  return `${path}${path.includes("?") ? "&" : "?"}lang=${locale}`;
}

function filtersToQuery(filters: ReviewFilters = {}): string {
  const params = new URLSearchParams();
  if (filters.page && filters.page > 0) params.set("page", String(filters.page));
  if (filters.product) params.set("product", filters.product);
  if (filters.post) params.set("post", filters.post);
  if (filters.user != null) params.set("user", String(filters.user));
  return params.toString();
}

/**
 * `GET /api/reviews/` with the documented `product` / `post` / `user`
 * filters. The backend enforces visibility: anonymous callers see approved
 * reviews only, authenticated users additionally see their own reviews in any
 * status, and staff see everything.
 */
export function getReviews(
  locale: Locale = "fa",
  filters: ReviewFilters = {},
): Promise<ReviewsResponse> {
  const query = filtersToQuery(filters);
  return apiRequest<ReviewsResponse>(
    withLang(`/api/reviews${query ? `?${query}` : ""}`, locale),
  );
}

/**
 * Public reviews of a single product (`GET /api/products/{slug}/reviews/`),
 * localized via the documented `lang` parameter.
 */
export function getProductReviews(
  slug: string,
  locale: Locale = "fa",
  page?: number,
  pageSize?: number,
): Promise<ReviewsResponse> {
  const params = new URLSearchParams();
  if (page && page > 0) params.set("page", String(page));
  if (pageSize && pageSize > 0) params.set("page_size", String(pageSize));
  const query = params.toString();
  return apiRequest<ReviewsResponse>(
    withLang(
      `/api/products/${encodeURIComponent(slug)}/reviews${query ? `?${query}` : ""}`,
      locale,
    ),
  );
}

/**
 * Creates a product or blog post review. Exactly one of `product`/`post`
 * must be present in the payload — the backend rejects both or neither.
 * New reviews always start in `pending` status.
 */
export function createReview(
  payload: ReviewWritePayload,
  locale: Locale = "fa",
): Promise<Review> {
  return apiRequest<Review>(withLang("/api/reviews", locale), {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getReview(
  id: number,
  locale: Locale = "fa",
): Promise<Review> {
  return apiRequest<Review>(withLang(`/api/reviews/${id}`, locale));
}

/** Full update (`PUT`): all writable fields are sent. */
export function updateReview(
  id: number,
  payload: ReviewWritePayload,
  locale: Locale = "fa",
): Promise<Review> {
  return apiRequest<Review>(withLang(`/api/reviews/${id}`, locale), {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

/**
 * Partial update (`PATCH`): only the provided fields change. Edited reviews
 * return to `pending` status on the backend.
 */
export function patchReview(
  id: number,
  payload: ReviewPatchPayload,
  locale: Locale = "fa",
): Promise<Review> {
  return apiRequest<Review>(withLang(`/api/reviews/${id}`, locale), {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteReview(
  id: number,
  locale: Locale = "fa",
): Promise<void> {
  await apiRequest<unknown>(withLang(`/api/reviews/${id}`, locale), {
    method: "DELETE",
  });
}
