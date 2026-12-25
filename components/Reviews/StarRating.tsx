"use client";

import { Star } from "lucide-react";

import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

const STARS = [1, 2, 3, 4, 5] as const;

/** Read-only 1–5 star rating display with an accessible value label. */
export default function StarRating({
  value,
  size = 15,
  className,
}: {
  value: number;
  size?: number;
  className?: string;
}) {
  const { t } = useI18n();

  return (
    <div
      dir="ltr"
      role="img"
      aria-label={t("reviewsRatingValue", { value })}
      className={cn("flex items-center gap-0.5", className)}
    >
      {STARS.map((star) => (
        <Star
          key={star}
          size={size}
          aria-hidden="true"
          className={star <= value ? "fill-current text-warning" : "text-ink-secondary"}
        />
      ))}
    </div>
  );
}
