"use client";

import { useEffect, useMemo, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

export function useIsMobile(breakpoint: number = 768): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < breakpoint);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [breakpoint]);

  return isMobile;
}

export function useScrollY(): number {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrollY(window.scrollY);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return scrollY;
}

const RECENTLY_VIEWED_KEY = "jolfa:recently-viewed";
const LEGACY_RECENTLY_VIEWED_KEY = "adagio:recently-viewed";
const RECENTLY_VIEWED_LIMIT = 8;
/** Storage cap across languages (per-language display stays at RECENTLY_VIEWED_LIMIT). */
const RECENTLY_VIEWED_STORED_LIMIT = 32;

export type RecentlyViewedItem = {
  id: number;
  slug: string;
  title: string;
  image: string | null;
  /**
   * Language the item text was recorded in. Entries are only ever shown in the
   * language they were created with, so a language switch can never surface a
   * title in a different language. Legacy entries predate i18n and were always
   * recorded in Farsi.
   */
  locale?: Locale;
};

function itemLocale(item: RecentlyViewedItem): Locale {
  return item.locale ?? "fa";
}

export function useRecentlyViewed(
  current: (RecentlyViewedItem & { locale: Locale }) | null,
  locale: Locale = "fa",
): RecentlyViewedItem[] {
  const [stored, setStored] = useState<RecentlyViewedItem[]>([]);

  useEffect(() => {
    if (!current) return;
    try {
      const storedItems: RecentlyViewedItem[] = JSON.parse(
        window.localStorage.getItem(RECENTLY_VIEWED_KEY) ??
          window.localStorage.getItem(LEGACY_RECENTLY_VIEWED_KEY) ??
          "[]",
      );
      // One entry per product and language: viewing a product again in the
      // same language refreshes it without dropping other languages' history.
      const others = storedItems.filter(
        (item) =>
          !(item.id === current.id && itemLocale(item) === current.locale),
      );
      const next = [current, ...others].slice(0, RECENTLY_VIEWED_STORED_LIMIT);
      setStored(next);
      window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
    } catch {
      // localStorage unavailable (privacy mode, disabled storage, etc.)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, current?.locale]);

  return useMemo(
    () =>
      stored
        .filter((item) => item.id !== current?.id && itemLocale(item) === locale)
        .slice(0, RECENTLY_VIEWED_LIMIT),
    [stored, current?.id, locale],
  );
}
