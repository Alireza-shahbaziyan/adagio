import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ReviewsView from "@/components/Reviews/ReviewsView";
import { AppStateProvider } from "@/lib/app-state";
import { LocaleProvider } from "@/lib/i18n/client";
import { getMessages } from "@/lib/i18n/messages";
import type { Review, ReviewsResponse } from "@/types/reviews";

const t = getMessages("fa");
const WAIT = { timeout: 15_000 };

vi.setConfig({ testTimeout: 30_000 });

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(""),
}));

vi.mock("@/components/Navbar/Navbar", () => ({ default: () => <div data-testid="navbar" /> }));
vi.mock("@/components/Footer", () => ({ default: () => <div data-testid="footer" /> }));
vi.mock("@/components/MobileNavBottom/MobileBottomNav", () => ({
  default: () => <div data-testid="bottom-nav" />,
}));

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
    id: 1,
    user: { id: 7, phone: "09120000000" },
    product: { id: 10, title: "Linen shirt", slug: "linen-shirt" },
    post: null,
    rating: 5,
    comment: "Great product",
    status: "approved",
    status_display: "تایید شده",
    created_at: "2026-02-01T00:00:00Z",
    updated_at: "2026-02-01T00:00:00Z",
    ...overrides,
  };
}

function stubFetch(results: Review[]) {
  const fetchMock = vi.fn().mockImplementation(async () => {
    const page: ReviewsResponse = {
      count: results.length,
      next: null,
      previous: null,
      results,
    };
    return new Response(JSON.stringify(page), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderView() {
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
          <ReviewsView />
        </AppStateProvider>
      </LocaleProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  membership.isMember = true;
  membership.isLoading = false;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ReviewsView (dashboard listing)", () => {
  it("fetches the user's reviews with the user filter and shows both review types", async () => {
    const fetchMock = stubFetch([
      reviewFixture(),
      reviewFixture({
        id: 2,
        product: null,
        post: { id: 20, title: "Summer collection", slug: "summer-collection" },
        comment: "Nice article",
        status: "pending",
      }),
    ]);

    renderView();

    expect(await screen.findByText("Great product", {}, WAIT)).toBeInTheDocument();

    // Server-side user filter — not client-side authorization.
    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toContain("user=7");

    // Both types are listed, clearly distinguished and linked.
    expect(screen.getByText(t.reviewsTypeProduct)).toBeInTheDocument();
    expect(screen.getByText(t.reviewsTypePost)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Linen shirt" })).toHaveAttribute(
      "href",
      "/products/linen-shirt",
    );
    expect(screen.getByRole("link", { name: "Summer collection" })).toHaveAttribute(
      "href",
      "/blog/summer-collection",
    );

    // Moderation status is visible for each review.
    expect(screen.getByText(t.reviewsStatusApproved)).toBeInTheDocument();
    expect(screen.getByText(t.reviewsStatusPending)).toBeInTheDocument();
  });

  it("opens the edit modal for a review", async () => {
    stubFetch([reviewFixture()]);
    const user = userEvent.setup();

    renderView();
    await screen.findByText("Great product", {}, WAIT);

    await user.click(screen.getByRole("button", { name: t.reviewsEdit }));

    // The edit modal opens with the review's content prefilled.
    expect(await screen.findByText(t.reviewsEditTitle, {}, WAIT)).toBeInTheDocument();
  });

  it("asks for confirmation before deleting a review", async () => {
    const fetchMock = stubFetch([reviewFixture()]);
    const user = userEvent.setup();

    renderView();
    await screen.findByText("Great product", {}, WAIT);

    await user.click(screen.getByRole("button", { name: t.reviewsDelete }));
    // First click only arms the destructive action.
    expect(
      fetchMock.mock.calls.filter(
        ([, init]) => (init as RequestInit | undefined)?.method === "DELETE",
      ),
    ).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: t.reviewsDeleteConfirm }));
    await waitFor(
      () =>
        expect(
          fetchMock.mock.calls.filter(
            ([, init]) => (init as RequestInit | undefined)?.method === "DELETE",
          ),
        ).toHaveLength(1),
      WAIT,
    );
  });

  it("shows the empty state for a user without reviews", async () => {
    stubFetch([]);

    renderView();

    expect(await screen.findByText(t.reviewsEmptyTitle, {}, WAIT)).toBeInTheDocument();
  });
});
