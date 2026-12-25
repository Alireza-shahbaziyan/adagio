"use client";

import type { ComponentProps } from "react";
import { motion, useReducedMotion } from "motion/react";

import useAsyncAction from "@/hooks/useAsyncAction";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

interface LoadingButtonProps extends ComponentProps<"button"> {
  /** Async click handler; the button shows feedback until it settles. */
  onClickAsync?: (event: React.MouseEvent<HTMLButtonElement>) => Promise<unknown>;
  /** External control (e.g. a mutation `isPending`) — overrides internal state. */
  loading?: boolean;
  /** Optional label shown while pending (defaults to the localized "Loading…"). */
  loadingLabel?: string;
}

/**
 * A drop-in async button: keeps the caller's styling (via `className` and all
 * native button props), prevents duplicate clicks while running, and restores
 * its idle state after success *or* failure.
 */
export default function LoadingButton({
  children,
  className,
  onClickAsync,
  onClick,
  loading,
  loadingLabel,
  disabled,
  type,
  ...props
}: LoadingButtonProps) {
  const { t } = useI18n();
  const reduceMotion = useReducedMotion();
  const { isPending: internalPending, run } = useAsyncAction<
    [React.MouseEvent<HTMLButtonElement>]
  >(async (event) => {
    await onClickAsync?.(event);
  });

  const isPending = loading ?? internalPending;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (isPending || disabled) return;
    onClick?.(event);
    if (event.defaultPrevented || !onClickAsync) return;
    // Errors are the action's own business (toasts, field errors); the button
    // only guarantees it restores its idle state.
    void run(event).catch(() => undefined);
  };

  return (
    <button
      {...props}
      type={type ?? "button"}
      className={cn("inline-flex items-center justify-center gap-2", className)}
      disabled={disabled || isPending}
      aria-busy={isPending || undefined}
      onClick={handleClick}
    >
      {isPending ? (
        <>
          <motion.span
            aria-hidden="true"
            data-motion={reduceMotion ? "reduced" : "animated"}
            className="size-4 shrink-0 rounded-full border-2 border-current border-t-transparent"
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={
              reduceMotion
                ? undefined
                : { duration: 0.8, repeat: Infinity, ease: "linear" }
            }
          />
          {loadingLabel ?? t("loading")}
        </>
      ) : (
        children
      )}
    </button>
  );
}
