import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { useRecentlyViewed, type RecentlyViewedItem } from "@/lib/hooks";
import type { Locale } from "@/lib/i18n/config";

const STORAGE_KEY = "jolfa:recently-viewed";

function item(
  id: number,
  title: string,
  locale?: Locale,
): RecentlyViewedItem & { locale: Locale } {
  return {
    id,
    slug: `product-${id}`,
    title,
    image: null,
    locale: locale ?? "fa",
  };
}

function seeded(entries: RecentlyViewedItem[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

beforeEach(() => {
  window.localStorage.clear();
});

describe("useRecentlyViewed", () => {
  it("records the current product and shows the previous ones", () => {
    seeded([item(1, "محصول یک", "fa")]);

    const { result } = renderHook(() =>
      useRecentlyViewed(item(2, "محصول دو", "fa"), "fa"),
    );

    expect(result.current.map((entry) => entry.id)).toEqual([1]);
    const stored = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "[]",
    ) as RecentlyViewedItem[];
    expect(stored.map((entry) => entry.id)).toEqual([2, 1]);
  });

  it("never shows entries recorded in a different language", () => {
    seeded([
      item(1, "محصول فارسی", "fa"),
      item(2, "English product", "en"),
      item(3, "منتج عربي", "ar"),
    ]);

    const { result, rerender } = renderHook(
      ({ locale }: { locale: Locale }) =>
        useRecentlyViewed(item(10, "Current", locale), locale),
      { initialProps: { locale: "fa" as Locale } },
    );

    expect(result.current.map((entry) => entry.title)).toEqual([
      "محصول فارسی",
    ]);

    // Switching language must refresh the list to that language only.
    rerender({ locale: "en" });
    expect(result.current.map((entry) => entry.title)).toEqual([
      "English product",
    ]);

    rerender({ locale: "ar" });
    expect(result.current.map((entry) => entry.title)).toEqual(["منتج عربي"]);
  });

  it("treats legacy pre-i18n entries as Farsi", () => {
    seeded([
      { id: 1, slug: "product-1", title: "قدیمی", image: null },
      item(2, "English product", "en"),
    ]);

    const { result } = renderHook(() =>
      useRecentlyViewed(item(10, "Current", "fa"), "fa"),
    );

    expect(result.current.map((entry) => entry.id)).toEqual([1]);
  });

  it("keeps per-language history when a product is viewed again in another language", () => {
    seeded([item(1, "محصول یک", "fa")]);

    // Product 1 is viewed again in English; both language entries are kept.
    renderHook(
      ({ locale }: { locale: Locale }) =>
        useRecentlyViewed(item(1, "English product", locale), locale),
      { initialProps: { locale: "en" as Locale } },
    );

    const stored = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "[]",
    ) as RecentlyViewedItem[];
    expect(
      stored
        .filter((entry) => entry.id === 1)
        .map((entry) => ({ locale: entry.locale, title: entry.title }))
        .sort((a, b) => (a.locale ?? "").localeCompare(b.locale ?? "")),
    ).toEqual([
      { locale: "en", title: "English product" },
      { locale: "fa", title: "محصول یک" },
    ]);

    // Once another product is being viewed, each language list shows its own
    // version of product 1 — never the other language's text.
    const { result, rerender } = renderHook(
      ({ locale }: { locale: Locale }) =>
        useRecentlyViewed(item(2, "Current", locale), locale),
      { initialProps: { locale: "fa" as Locale } },
    );
    expect(result.current.map((entry) => entry.title)).toEqual(["محصول یک"]);

    rerender({ locale: "en" });
    expect(result.current.map((entry) => entry.title)).toEqual([
      "English product",
    ]);
  });

  it("returns to the same language-specific list after switching languages", () => {
    seeded([item(1, "محصول یک", "fa"), item(2, "English product", "en")]);

    const { result, rerender } = renderHook(
      ({ locale }: { locale: Locale }) =>
        useRecentlyViewed(item(9, "Current", locale), locale),
      { initialProps: { locale: "fa" as Locale } },
    );

    expect(result.current.map((entry) => entry.title)).toEqual(["محصول یک"]);

    rerender({ locale: "en" });
    expect(result.current.map((entry) => entry.title)).toEqual([
      "English product",
    ]);

    rerender({ locale: "fa" });
    expect(result.current.map((entry) => entry.title)).toEqual(["محصول یک"]);
  });
});
