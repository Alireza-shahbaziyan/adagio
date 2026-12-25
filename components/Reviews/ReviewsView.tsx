"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { MessageSquarePlus } from "lucide-react";

import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import ReviewFormModal from "@/components/Reviews/ReviewFormModal";
import ReviewListItem from "@/components/Reviews/ReviewListItem";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMembership } from "@/hooks/useMembership";
import { useMyReviews } from "@/hooks/useReviews";
import { useI18n } from "@/lib/i18n/client";
import type { Review } from "@/types/reviews";

function ReviewsSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {[0, 1, 2].map((item) => (
        <Skeleton key={item} className="h-36 w-full rounded-2xl bg-card" />
      ))}
    </div>
  );
}

function ReviewsInner() {
  const { t, href } = useI18n();
  const { isMember, isLoading: memberLoading } = useMembership();
  const {
    myReviews,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useMyReviews();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | undefined>(undefined);

  if (memberLoading) {
    return (
      <div className="page-container max-w-3xl py-10">
        <Skeleton className="mb-6 h-10 w-48 bg-card" />
        <ReviewsSkeleton />
      </div>
    );
  }

  if (!isMember) {
    return (
      <div className="page-container max-w-3xl py-12 text-center">
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-14 text-card-foreground">
          <p className="text-lg font-bold">{t("reviewsLoginTitle")}</p>
          <p className="mt-2 mb-7 text-sm leading-7 text-ink-secondary">
            {t("reviewsLoginDesc")}
          </p>
          <Link
            href={href(`/login?next=${encodeURIComponent(href("/reviews"))}`)}
            className="btn-primary"
          >
            {t("reviewsLoginCta")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container max-w-3xl py-8 md:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-5xl">
            {t("reviewsTitle")}
          </h1>
          <p className="mt-2 text-sm leading-7 text-ink-secondary">{t("reviewsDesc")}</p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setEditingReview(undefined);
            setModalOpen(true);
          }}
          className="h-11 shrink-0 rounded-full px-6 text-sm font-bold"
        >
          <MessageSquarePlus size={17} aria-hidden="true" />
          {t("reviewsAdd")}
        </Button>
      </div>

      {isLoading ? (
        <ReviewsSkeleton />
      ) : isError ? (
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-14 text-center text-card-foreground">
          <p className="text-lg font-bold">{t("reviewsLoadErrorTitle")}</p>
          <p className="mt-2 mb-7 text-sm leading-7 text-ink-secondary">
            {t("reviewsLoadErrorDesc")}
          </p>
          <Button type="button" onClick={() => refetch()} className="rounded-full px-7">
            {t("retry")}
          </Button>
        </div>
      ) : myReviews.length === 0 ? (
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-14 text-center text-card-foreground">
          <p className="text-lg font-bold">{t("reviewsEmptyTitle")}</p>
          <p className="mt-2 mb-7 text-sm leading-7 text-ink-secondary">
            {t("reviewsEmptyDesc")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              onClick={() => {
                setEditingReview(undefined);
                setModalOpen(true);
              }}
              className="rounded-full px-7"
            >
              {t("reviewsAdd")}
            </Button>
            <Link href={href("/products")} className="btn-secondary">
              {t("reviewsGoShop")}
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {myReviews.map((review) => (
              <ReviewListItem
                key={review.id}
                review={review}
                onEdit={(item) => {
                  setEditingReview(item);
                  setModalOpen(true);
                }}
              />
            ))}
          </div>

          {hasNextPage ? (
            <div className="mt-8 text-center">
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

      <ReviewFormModal
        open={modalOpen}
        mode={editingReview ? "edit" : "create"}
        review={editingReview}
        onOpenChange={setModalOpen}
      />
    </div>
  );
}

export default function ReviewsView() {
  return (
    <>
      <Navbar variant="default" />
      <main id="main-content" className="min-h-[70vh] bg-background pb-24 text-ink md:pb-0">
        <Suspense
          fallback={
            <div className="page-container max-w-3xl py-10">
              <Skeleton className="mb-6 h-10 w-48 bg-card" />
              <Skeleton className="h-24 w-full rounded-2xl bg-card" />
            </div>
          }
        >
          <ReviewsInner />
        </Suspense>
      </main>
      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
