"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

import { useI18n } from "@/lib/i18n/client";

const TOP_THRESHOLD = 96;
const BOTTOM_THRESHOLD = 96;

export default function ArticleScrollButtons() {
  const { t } = useI18n();
  const [atTop, setAtTop] = useState(true);
  const [atBottom, setAtBottom] = useState(false);

  useEffect(() => {
    const updateState = () => {
      const root = document.documentElement;
      const scrolled = window.scrollY;
      const viewportEnd = scrolled + window.innerHeight;
      setAtTop(scrolled <= TOP_THRESHOLD);
      setAtBottom(viewportEnd >= root.scrollHeight - BOTTOM_THRESHOLD);
    };

    let frame = 0;
    const handleChange = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updateState();
      });
    };

    updateState();
    window.addEventListener("scroll", handleChange, { passive: true });
    window.addEventListener("resize", handleChange);
    return () => {
      window.removeEventListener("scroll", handleChange);
      window.removeEventListener("resize", handleChange);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const smoothScrollTo = useCallback((top: number) => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
  }, []);

  const buttonClass =
    "flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-ink shadow-elevated transition-colors hover:bg-action hover:text-action-foreground";

  return (
    <div className="fixed bottom-[calc(5.5rem_+env(safe-area-inset-bottom))] start-4 z-40 flex flex-col gap-2.5 md:bottom-8 md:start-6">
      {!atTop && (
        <button type="button" onClick={() => smoothScrollTo(0)} aria-label={t("blogScrollTop")} title={t("blogScrollTop")} className={buttonClass}>
          <ChevronDown size={18} aria-hidden="true" className="rotate-180" />
        </button>
      )}
      {!atBottom && (
        <button type="button" onClick={() => smoothScrollTo(document.documentElement.scrollHeight)} aria-label={t("blogScrollBottom")} title={t("blogScrollBottom")} className={buttonClass}>
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
