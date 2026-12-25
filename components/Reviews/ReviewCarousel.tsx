"use client";

import { A11y, EffectCoverflow, Keyboard, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import ReviewCard from "@/components/Reviews/ReviewCard";
import { useI18n } from "@/lib/i18n/client";
import type { Review } from "@/types/reviews";

import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/navigation";
import "swiper/css/pagination";

/**
 * Horizontal coverflow carousel of review cards. The centered slide is the
 * active one, adjacent slides stay partially visible to signal navigation,
 * and Swiper handles touch, mouse and keyboard interaction in both RTL and
 * LTR layouts (direction is taken from the document/container `dir`).
 */
export default function ReviewCarousel({ reviews }: { reviews: Review[] }) {
  const { direction, t } = useI18n();

  return (
    <div dir={direction} className="review-carousel relative">
      <Swiper
        dir={direction}
        modules={[EffectCoverflow, Navigation, Pagination, Keyboard, A11y]}
        effect="coverflow"
        centeredSlides
        grabCursor
        speed={450}
        watchOverflow
        coverflowEffect={{
          rotate: 0,
          stretch: 0,
          depth: 140,
          modifier: 2,
          slideShadows: false,
        }}
        slidesPerView={1.15}
        spaceBetween={16}
        breakpoints={{
          640: { slidesPerView: 1.6, spaceBetween: 20 },
          1024: { slidesPerView: 2.4, spaceBetween: 24 },
        }}
        navigation={{ nextEl: ".review-carousel-next", prevEl: ".review-carousel-prev" }}
        pagination={{ clickable: true }}
        keyboard={{ enabled: true }}
        a11y={{
          enabled: true,
          prevSlideMessage: t("reviewsPrev"),
          nextSlideMessage: t("reviewsNext"),
        }}
        className="!pb-14"
      >
        {reviews.map((review) => (
          <SwiperSlide key={review.id} className="!h-auto">
            <ReviewCard review={review} />
          </SwiperSlide>
        ))}
      </Swiper>

      <button
        type="button"
        aria-label={t("reviewsPrev")}
        className="review-carousel-prev absolute start-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line-subtle bg-card text-ink shadow-elevated transition-colors hover:bg-action-hover hover:text-action-hover-foreground"
      >
        {direction === "rtl" ? (
          <ChevronRight size={18} aria-hidden="true" />
        ) : (
          <ChevronLeft size={18} aria-hidden="true" />
        )}
      </button>
      <button
        type="button"
        aria-label={t("reviewsNext")}
        className="review-carousel-next absolute end-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line-subtle bg-card text-ink shadow-elevated transition-colors hover:bg-action-hover hover:text-action-hover-foreground"
      >
        {direction === "rtl" ? (
          <ChevronLeft size={18} aria-hidden="true" />
        ) : (
          <ChevronRight size={18} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
