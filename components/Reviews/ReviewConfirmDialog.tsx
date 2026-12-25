"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n/client";

/**
 * Confirmation modal shared by every review submission flow. The API request
 * is only ever performed from its explicit Confirm action; Cancel closes the
 * modal without sending anything.
 */
export default function ReviewConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  isPending,
  error = null,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
  error?: string | null;
}) {
  const { t, direction } = useI18n();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) onOpenChange(next);
      }}
    >
      <DialogContent dir={direction} closeLabel={t("close")} className="sm:max-w-md">
        <h2 className="font-display text-2xl font-semibold text-popover-foreground">
          {t("reviewsConfirmTitle")}
        </h2>
        <p className="mt-2 text-sm leading-7 text-ink-secondary">
          {t("reviewsConfirmMessage")}
        </p>

        {error ? (
          <p role="alert" className="feedback-error mt-4 rounded-xl px-4 py-3 text-sm">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
          <Button
            type="button"
            disabled={isPending}
            onClick={onConfirm}
            className="h-11 flex-1 rounded-full text-sm font-bold"
          >
            {isPending ? t("reviewsSubmitting") : t("reviewsConfirmSubmit")}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
            className="h-11 flex-1 rounded-full text-sm"
          >
            {t("reviewsConfirmCancel")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
