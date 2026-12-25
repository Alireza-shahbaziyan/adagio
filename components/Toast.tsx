"use client";

import { X } from "lucide-react";

import { useAppState } from "@/lib/app-state";
import { useI18n } from "@/lib/i18n/client";

export default function Toast() {
  const { toastMessage, toastVisible, hideToast } = useAppState();
  const { t } = useI18n();

  if (!toastVisible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[92px] left-1/2 z-[3000] flex w-fit min-w-0 max-w-[calc(100vw_-_2rem)] -translate-x-1/2 items-start gap-3 rounded-2xl border border-line bg-card px-5 py-3.5 text-sm leading-6 text-card-foreground shadow-elevated md:bottom-8"
    >
      <p className="min-w-0 flex-1 whitespace-normal break-words [overflow-wrap:anywhere]">
        {toastMessage}
      </p>
      <button
        type="button"
        onClick={hideToast}
        aria-label={t("close")}
        className="-me-1.5 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
