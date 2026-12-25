import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ReviewsSection from "@/components/Reviews/ReviewsSection";
import { AppStateProvider } from "@/lib/app-state";
import { LocaleProvider } from "@/lib/i18n/client";
import { getMessages } from "@/lib/i18n/messages";
import type { Review, ReviewsResponse, ReviewTarget } from "@/types/reviews";

const t = getMessages("fa");
const WAIT = { timeout: 15_000 };

// UserEvent-driven flows need headroom on loaded CI runners.
vi.setConfig({ testTimeout: 30_000 });

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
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

const membership = vi.hoisted(() => ({ isMember: true, isLoading: false }));

vi.mock("@/hooks/useMembership", () => ({
  useMembership: () => ({
    user: { id: 7, phone: "09120000000", full_name: "", avatar: null },
    isMember: membership.isMember,
    isGuest: !membership.isLoading && !membership.isMember,
    isLoading: membership.isLoading,
    isError: false,
    refetch: vi.fn(),
  }),
}));

vi.mock("@/hooks/useMe", () => ({
  useMe: () => ({
    data: { id: 7, phone: "09120000000", full_name: "", avatar: null },
    isLoading: false,
    isError: false,
  }),
}));

function reviewFixture(overrides: Partial<Review> = {}): Review {
  return {
    id: 31,
    user: { id: 9, phone: "09123456789" },
    product: null,
    post: { id: 10, title: "Test post", slug: "test-post" },
    rating: 4,
    comment: "Great article, very useful.",
    status: "approved",
    status_display: "تایید شده",
    created_at: "2026-02-01T00:00:00Z",
    updated_at: "2026-02-01T00:00:00Z",
    ...overrides,
  };
}

function page(results: Review[], next: string | null = null): ReviewsResponse {
  return { count: results.length, next, previous: null, results };
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

interface MockOptions {
  listing?: Review[];
  myReview?: Review | null;
}

function stubFetch({ listing = [], myReview = null }: MockOptions = {}) {
  const fetchMock = vi
    .fn()
    .mockImplementation(async (url: string | URL | Request, init?: RequestInit) => {
      const target = String(url);
      const method = init?.method ?? "GET";
      if (method === "POST" || method === "PATCH") {
        return json({ id: 31, rating: 5, comment: "x" });
      }
      if (target.includes("/api/products/")) return json(page(listing));
      if (target.includes("user=")) return json(page(myReview ? [myReview] : []));
      return json(page(listing));
    });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderSection(
  target: ReviewTarget = { type: "post", slug: "test-post" },
  allowComments = true,
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <LocaleProvider locale="fa" messages={t}>
        <AppStateProvider>
          <ReviewsSection target={target} title="Test content" allowComments={allowComments} />
        </AppStateProvider>
      </LocaleProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  membership.isMember = true;
  membership.isLoading = false;
  document.cookie = "csrftoken=test-csrf";
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ReviewsSection (product & blog post pages)", () => {
  it("loads product reviews for the product slug and shows only approved ones publicly", async () => {
    const fetchMock = stubFetch({
      listing: [
        reviewFixture({
          id: 1,
          product: { id: 10, title: "Test product", slug: "test-product" },
          post: null,
          comment: "Approved product review",
          status: "approved",
        }),
        reviewFixture({
          id: 2,
          product: { id: 10, title: "Test product", slug: "test-product" },
          post: null,
          comment: "Pending product review",
          status: "pending",
          user: { id: 7, phone: "09120000000" },
        }),
      ],
    });

    renderSection({ type: "product", slug: "test-product" });

    expect(
      await screen.findByText("Approved product review", {}, WAIT),
    ).toBeInTheDocument();
    // Unapproved reviews never enter the public carousel.
    expect(screen.queryByText("Pending product review")).not.toBeInTheDocument();

    const listCall = fetchMock.mock.calls.find(([url]) =>
      String(url).includes("/api/products/test-product/reviews"),
    );
    expect(listCall).toBeDefined();
    expect(String((listCall as unknown[])[0])).toContain("lang=fa");
  });

  it("submits a blog post review sending exactly one of product/post", async () => {
    const fetchMock = stubFetch();
    const user = userEvent.setup();

    renderSection();

    await screen.findByRole("button", { name: t.reviewsSubmit }, WAIT);

    await user.click(
      screen.getByRole("radio", { name: t.reviewsRatingValue.replace("{value}", "5") }),
    );
    fireEvent.change(screen.getByLabelText(t.reviewsCommentLabel), {
      target: { value: "Very useful." },
    });
    await user.click(screen.getByRole("button", { name: t.reviewsSubmit }));

    // Confirmation modal opens — nothing has been sent yet.
    expect(screen.getByText(t.reviewsConfirmTitle)).toBeInTheDocument();
    const posts = fetchMock.mock.calls.filter(
      ([url, init]) =>
        String(url).includes("/api/reviews") && (init as RequestInit | undefined)?.method === "POST",
    );
    expect(posts).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: t.reviewsConfirmSubmit }));

    await waitFor(
      () =>
        expect(
          fetchMock.mock.calls.filter(
            ([url, init]) =>
              String(url).includes("/api/reviews") &&
              (init as RequestInit | undefined)?.method === "POST",
          ),
        ).toHaveLength(1),
      WAIT,
    );
    const [, init] = fetchMock.mock.calls.find(
      ([url, init]) =>
        String(url).includes("/api/reviews") && (init as RequestInit | undefined)?.method === "POST",
    ) as [string, RequestInit];
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;
    expect(body).toEqual({ post: "test-post", rating: 5, comment: "Very useful." });
    expect("product" in body).toBe(false);
  });

  it("shows the user's existing review with an edit option instead of a second form", async () => {
    const fetchMock = stubFetch({
      myReview: reviewFixture({
        id: 5,
        user: { id: 7, phone: "09120000000" },
        status: "pending",
        comment: "My own review",
      }),
    });
    const user = userEvent.setup();

    renderSection();

    expect(await screen.findByText(t.reviewsYourReviewTitle, {}, WAIT)).toBeInTheDocument();
    expect(screen.getByText("My own review")).toBeInTheDocument();
    // Moderation status is shown for the user's own review.
    expect(screen.getByText(t.reviewsStatusPending)).toBeInTheDocument();
    expect(screen.getByText(t.reviewsPendingNote)).toBeInTheDocument();
    // No duplicate submission form.
    expect(screen.queryByRole("button", { name: t.reviewsSubmit })).not.toBeInTheDocument();

    // Editing works and sends PATCH (never both target fields).
    await user.click(screen.getByRole("button", { name: t.reviewsEdit }));
    fireEvent.change(screen.getByLabelText(t.reviewsCommentLabel), {
      target: { value: "Updated comment" },
    });
    await user.click(screen.getByRole("button", { name: t.reviewsSave }));
    await user.click(screen.getByRole("button", { name: t.reviewsConfirmSubmit }));

    await waitFor(
      () =>
        expect(
          fetchMock.mock.calls.filter(
            ([url, init]) =>
              String(url).includes("/api/reviews/5") &&
              (init as RequestInit | undefined)?.method === "PATCH",
          ),
        ).toHaveLength(1),
      WAIT,
    );
  });

  it("hides the form and explains when comments are disabled", async () => {
    stubFetch();

    renderSection({ type: "post", slug: "test-post" }, false);

    expect(await screen.findByText(t.reviewsClosedTitle, {}, WAIT)).toBeInTheDocument();
    expect(screen.getByText(t.reviewsClosedDesc)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t.reviewsSubmit })).not.toBeInTheDocument();
  });

  it("shows only a login prompt for unauthenticated visitors", async () => {
    membership.isMember = false;
    stubFetch();

    renderSection();

    expect(await screen.findByText(t.reviewsLoginTitle, {}, WAIT)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t.reviewsSubmit })).not.toBeInTheDocument();
  });

  it("renders the carousel for approved reviews with RTL direction", async () => {
    stubFetch({
      listing: [
        reviewFixture({ id: 1, comment: "First review" }),
        reviewFixture({ id: 2, comment: "Second review" }),
      ],
    });

    renderSection();

    expect(await screen.findByText("First review", {}, WAIT)).toBeInTheDocument();
    expect(screen.getByText("Second review")).toBeInTheDocument();

    const carousel = document.querySelector(".review-carousel");
    expect(carousel).not.toBeNull();
    expect(carousel?.getAttribute("dir")).toBe("rtl");
    // Coverflow effect is active on the swiper wrapper.
    expect(document.querySelector(".swiper-coverflow")).not.toBeNull();
    // Exactly one row of slides.
    expect(document.querySelectorAll(".swiper-slide")).toHaveLength(2);
    expect(within(carousel as HTMLElement).getAllByRole("article")).toHaveLength(2);
  });
});
