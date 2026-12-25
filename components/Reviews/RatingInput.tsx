"use client";

import { Star } from "lucide-react";

import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

const STARS = [1, 2, 3, 4, 5] as const;

/**
 * Accessible 1–5 star rating control (radiogroup). Works in RTL/LTR since the
 * visual order is explicit per star and the group is laid out `dir="ltr"`.
 */
export default function RatingInput({
  value,
  onChange,
  disabled = false,
  invalid = false,
}: {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const { t } = useI18n();

  return (
    <div
      role="radiogroup"
      aria-label={t("reviewsRatingLabel")}
      aria-invalid={invalid || undefined}
      dir="ltr"
      className="flex items-center gap-1"
    >
      {STARS.map((star) => {
        const active = star <= value;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={t("reviewsRatingValue", { value: star })}
            disabled={disabled}
            onClick={() => onChange(star)}
            className={cn(
              "rounded-full p-1.5 transition-colors",
              active ? "text-warning" : "text-ink-secondary",
              !disabled && "hover:bg-action-hover hover:text-action-hover-foreground",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
            )}
          >
            <Star
              size={22}
              aria-hidden="true"
              className={cn(active && "fill-current")}
            />
          </button>
        );
      })}
    </div>
  );
}
