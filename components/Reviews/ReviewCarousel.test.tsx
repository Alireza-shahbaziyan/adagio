import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import ReviewCarousel from "@/components/Reviews/ReviewCarousel";
import { LocaleProvider } from "@/lib/i18n/client";
import { getMessages } from "@/lib/i18n/messages";
import type { Review } from "@/types/reviews";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function reviewFixture(id: number, comment: string): Review {
  return {
    id,
    user: { id: id, phone: "09123456789" },
    product: null,
    post: { id: 10, title: "Test post", slug: "test-post" },
    rating: 4,
    comment,
    status: "approved",
    status_display: "تایید شده",
    created_at: "2026-02-01T00:00:00Z",
    updated_at: "2026-02-01T00:00:00Z",
  };
}

function renderCarousel(reviews: Review[], locale: "fa" | "en" = "fa") {
  return render(
    <LocaleProvider locale={locale} messages={getMessages(locale)}>
      <ReviewCarousel reviews={reviews} />
    </LocaleProvider>,
  );
}

vi.stubGlobal("ResizeObserver", ResizeObserverStub);
window.matchMedia = vi.fn().mockImplementation((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
})) as unknown as typeof window.matchMedia;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ReviewCarousel (coverflow)", () => {
  it("renders a single row of review slides with the coverflow effect", () => {
    renderCarousel([reviewFixture(1, "First"), reviewFixture(2, "Second")]);

    expect(document.querySelector(".swiper")).not.toBeNull();
    expect(document.querySelector(".swiper-coverflow")).not.toBeNull();
    expect(document.querySelectorAll(".swiper-slide")).toHaveLength(2);
    expect(screen.getByText("First")).toBeInTheDocument();
    expect(screen.getByText("Second")).toBeInTheDocument();
  });

  it("uses the RTL direction of the current locale and LTR for English", () => {
    const { unmount } = renderCarousel([reviewFixture(1, "First")]);
    expect(document.querySelector(".review-carousel")?.getAttribute("dir")).toBe("rtl");
    unmount();

    renderCarousel([reviewFixture(1, "First")], "en");
    expect(document.querySelector(".review-carousel")?.getAttribute("dir")).toBe("ltr");
  });

  it("renders a single review without breaking the layout", () => {
    renderCarousel([reviewFixture(1, "Only one")]);

    expect(document.querySelectorAll(".swiper-slide")).toHaveLength(1);
    expect(screen.getByText("Only one")).toBeInTheDocument();
    // Navigation controls are present even for a single slide.
    expect(screen.getByRole("button", { name: getMessages("fa").reviewsPrev })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: getMessages("fa").reviewsNext })).toBeInTheDocument();
  });
});
