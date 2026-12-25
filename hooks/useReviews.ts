"use client";

import { useMemo } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useMe } from "@/hooks/useMe";
import { useI18n } from "@/lib/i18n/client";
import { queryKeys } from "@/lib/queryKeys";
import { findOwnReview, reviewTargetFilter } from "@/lib/reviews";
import {
  createReview,
  deleteReview,
  getProductReviews,
  getReviews,
  patchReview,
} from "@/services/reviews.service";
import type {
  Review,
  ReviewPatchPayload,
  ReviewTarget,
  ReviewWritePayload,
  ReviewsResponse,
} from "@/types/reviews";

const REVIEW_QUERY_KEYS = [
  queryKeys.reviews,
  queryKeys.productReviews,
  queryKeys.postReviews,
] as const;

function invalidateReviews(queryClient: ReturnType<typeof useQueryClient>) {
  // Every review listing (user dashboard, product and post pages) is kept in
  // sync after any create/edit/delete — the backend may move a review back to
  // `pending`, so listings must be refetched rather than patched locally.
  for (const key of REVIEW_QUERY_KEYS) {
    queryClient.invalidateQueries({ queryKey: key });
  }
}

function flattenPages(data: { pages: ReviewsResponse[] } | undefined): Review[] {
  return (data?.pages ?? []).flatMap((page) => page.results ?? []);
}

/** The authenticated user's reviews (`GET /api/reviews/?user=<id>`). */
export function useMyReviews() {
  const { locale } = useI18n();
  const { data: me } = useMe();

  const query = useInfiniteQuery({
    queryKey: [...queryKeys.reviewsFor(locale), "user", me?.id ?? null],
    queryFn: ({ pageParam }) =>
      getReviews(locale, { page: pageParam, user: me?.id ?? 0 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.next ? allPages.length + 1 : undefined,
    enabled: !!me,
  });

  const myReviews = useMemo<Review[]>(
    () => flattenPages(query.data),
    [query.data],
  );

  return { ...query, myReviews };
}

/** Public reviews of a single product (`GET /api/products/{slug}/reviews/`). */
export function useProductReviews(slug: string) {
  const { locale } = useI18n();

  const query = useInfiniteQuery({
    queryKey: queryKeys.productReviewsFor(locale, slug),
    queryFn: ({ pageParam }) => getProductReviews(slug, locale, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.next ? allPages.length + 1 : undefined,
    enabled: Boolean(slug),
  });

  return { ...query, reviews: useMemo(() => flattenPages(query.data), [query.data]) };
}

/** Reviews of a single blog post (`GET /api/reviews/?post=<slug>`). */
export function usePostReviews(slug: string) {
  const { locale } = useI18n();

  const query = useInfiniteQuery({
    queryKey: queryKeys.postReviewsFor(locale, slug),
    queryFn: ({ pageParam }) =>
      getReviews(locale, { page: pageParam, post: slug }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.next ? allPages.length + 1 : undefined,
    enabled: Boolean(slug),
  });

  return { ...query, reviews: useMemo(() => flattenPages(query.data), [query.data]) };
}

/**
 * Reviews of whatever content a page is showing — a product or a blog post.
 * Only the matching query is enabled.
 */
export function useContentReviews(target: ReviewTarget) {
  const productQuery = useProductReviews(target.type === "product" ? target.slug : "");
  const postQuery = usePostReviews(target.type === "post" ? target.slug : "");
  return target.type === "product" ? productQuery : postQuery;
}

/**
 * The signed-in user's own review of a product or post (server-side
 * `?user=` + target filter) — used to prevent duplicate submissions and to
 * offer editing instead of a second form.
 */
export function useMyReviewFor(target: ReviewTarget) {
  const { locale } = useI18n();
  const { data: me } = useMe();

  const query = useQuery({
    queryKey: [
      ...queryKeys.reviewsFor(locale),
      "mine",
      target.type,
      target.slug,
      me?.id ?? null,
    ],
    queryFn: async () => {
      const response = await getReviews(locale, {
        ...reviewTargetFilter(target),
        user: me?.id ?? 0,
      });
      return response.results ?? [];
    },
    enabled: !!me && Boolean(target.slug),
  });

  const myReview = useMemo(
    () => findOwnReview(query.data ?? [], me?.id),
    [query.data, me?.id],
  );

  return { ...query, myReview };
}

export function useCreateReview() {
  const { locale } = useI18n();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ReviewWritePayload) => createReview(payload, locale),
    onSuccess: () => invalidateReviews(queryClient),
  });
}

/**
 * Partial update (`PATCH`) of an existing review — only the provided fields
 * (rating and/or comment) change; edited reviews return to `pending`.
 */
export function useUpdateReview() {
  const { locale } = useI18n();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: ReviewPatchPayload;
    }) => patchReview(id, payload, locale),
    onSuccess: () => invalidateReviews(queryClient),
  });
}

export function useDeleteReview() {
  const { locale } = useI18n();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteReview(id, locale),
    onSuccess: () => invalidateReviews(queryClient),
  });
}
