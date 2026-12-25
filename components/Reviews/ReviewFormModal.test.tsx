import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ReviewFormModal from "@/components/Reviews/ReviewFormModal";
import { AppStateProvider } from "@/lib/app-state";
import { LocaleProvider } from "@/lib/i18n/client";
import { getMessages } from "@/lib/i18n/messages";
import type { Review, ReviewsResponse } from "@/types/reviews";

const t = getMessages("fa");

type FetchCall = [string | URL | Request | undefined, RequestInit | undefined];

vi.mock("@/hooks/useMe", () => ({
  useMe: () => ({
    data: { id: 7, phone: "09120000000", full_name: "", avatar: null },
    isLoading: false,
    isError: false,
  }),
}));

function emptyPage(): ReviewsResponse {
  return { count: 0, next: null, previous: null, results: [] };
}

function searchResults() {
  return {
    count: 1,
    next: null,
    previous: null,
    results: [
      {
        id: 10,
        title: "Test product",
        slug: "test-product",
        short_description: "",
        featured: false,
        published_at: null,
        images: [],
        variants: [],
      },
    ],
  };
}

function reviewFixture(overrides: Partial<Review> = {}): Review {
  return {
    id: 21,
    user: { id: 7, phone: "09120000000" },
    product: { id: 10, title: "Test product", slug: "test-product" },
    post: null,
    rating: 3,
    comment: "Old comment",
    status: "pending",
    status_display: "در انتظار",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

function renderModal(
  props: Partial<Parameters<typeof ReviewFormModal>[0]> = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  const onOpenChange = vi.fn();

  render(
    <QueryClientProvider client={queryClient}>
      <LocaleProvider locale="fa" messages={t}>
        <AppStateProvider>
          <ReviewFormModal
            open
            mode="create"
            onOpenChange={onOpenChange}
            {...props}
          />
        </AppStateProvider>
      </LocaleProvider>
    </QueryClientProvider>,
  );

  return { onOpenChange };
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function methodMatches(call: FetchCall, method: string): boolean {
  return (call[1]?.method ?? "GET") === method;
}

function reviewCalls(calls: unknown[][], method: string): FetchCall[] {
  return calls
    .filter((call) => String(call[0]).includes("/api/reviews"))
    .filter((call) => methodMatches(call as FetchCall, method)) as FetchCall[];
}

async function fillCreateForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(
    screen.getByRole("searchbox", { name: t.reviewsProductLabel }),
    "test",
  );
  // Generous timeout: the search is debounced and CI runners can be slow.
  await user.click(
    await screen.findByText("Test product", {}, { timeout: 10_000 }),
  );

  await user.click(
    screen.getByRole("radio", {
      name: t.reviewsRatingValue.replace("{value}", "4"),
    }),
  );

  await user.type(
    screen.getByLabelText(t.reviewsCommentLabel),
    "Great product, will buy again.",
  );
}

const WAIT = { timeout: 10_000 };

// These tests drive a full userEvent flow (including the 300ms product-search
// debounce); they are slow by design and need headroom on loaded CI runners.
vi.setConfig({ testTimeout: 30_000 });

beforeEach(() => {
  document.cookie = "csrftoken=test-csrf";
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ReviewFormModal submission flow", () => {
  it("validates the form before opening the confirmation modal", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => json(emptyPage()));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderModal();

    await user.click(screen.getByRole("button", { name: t.reviewsSubmit }));

    // Validation blocks the flow: no confirmation modal and no request.
    expect(screen.queryByText(t.reviewsConfirmTitle)).not.toBeInTheDocument();
    expect(screen.getByText(t.reviewsProductRequired)).toBeInTheDocument();
    expect(screen.getByText(t.reviewsRatingRequired)).toBeInTheDocument();
    expect(screen.getByText(t.reviewsCommentRequired)).toBeInTheDocument();
    expect(reviewCalls(fetchMock.mock.calls, "POST")).toHaveLength(0);
  });

  it("never sends the POST before the user explicitly confirms", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementation(
        async (url: string | URL | Request, init?: RequestInit) => {
          const method = init?.method ?? "GET";
          if (String(url).includes("/api/search")) return json(searchResults());
          if (String(url).includes("/api/reviews") && method === "POST") {
            return json(
              { id: 1, product: "test-product", rating: 4, comment: "x" },
              201,
            );
          }
          return json(emptyPage());
        },
      );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderModal();
    await fillCreateForm(user);

    await user.click(screen.getByRole("button", { name: t.reviewsSubmit }));

    // Confirmation modal opens, but nothing has been submitted yet.
    expect(screen.getByText(t.reviewsConfirmTitle)).toBeInTheDocument();
    expect(reviewCalls(fetchMock.mock.calls, "POST")).toHaveLength(0);

    // Cancel closes the modal without submitting.
    await user.click(
      screen.getByRole("button", { name: t.reviewsConfirmCancel }),
    );
    expect(screen.queryByText(t.reviewsConfirmTitle)).not.toBeInTheDocument();
    expect(reviewCalls(fetchMock.mock.calls, "POST")).toHaveLength(0);

    // Re-submitting and confirming sends exactly one POST with the payload.
    await user.click(screen.getByRole("button", { name: t.reviewsSubmit }));
    await user.click(
      screen.getByRole("button", { name: t.reviewsConfirmSubmit }),
    );

    await waitFor(() =>
      expect(reviewCalls(fetchMock.mock.calls, "POST")).toHaveLength(1),
      WAIT,
    );
    const posts = reviewCalls(fetchMock.mock.calls, "POST");
    expect(JSON.parse(String(posts[0][1]?.body))).toEqual({
      product: "test-product",
      rating: 4,
      comment: "Great product, will buy again.",
    });
    expect(new Headers(posts[0][1]?.headers).get("X-CSRFToken")).toBe(
      "test-csrf",
    );
  });

  it("shows progress and blocks repeated submissions while pending", async () => {
    const pending: { resolve?: (value: Response) => void } = {};
    const fetchMock = vi
      .fn()
      .mockImplementation(
        async (url: string | URL | Request, init?: RequestInit) => {
          const method = init?.method ?? "GET";
          if (String(url).includes("/api/search")) return json(searchResults());
          if (String(url).includes("/api/reviews") && method === "POST") {
            return new Promise<Response>((resolve) => {
              pending.resolve = resolve;
            });
          }
          return json(emptyPage());
        },
      );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderModal();
    await fillCreateForm(user);
    await user.click(screen.getByRole("button", { name: t.reviewsSubmit }));

    await user.click(
      screen.getByRole("button", { name: t.reviewsConfirmSubmit }),
    );

    // Submission in progress: the button is disabled and shows progress.
    const progressButton = screen.getByRole("button", {
      name: t.reviewsSubmitting,
    });
    expect(progressButton).toBeDisabled();

    // A repeated click while pending must never send a second request.
    fireEvent.click(progressButton);
    expect(reviewCalls(fetchMock.mock.calls, "POST")).toHaveLength(1);

    pending.resolve?.(
      json({ id: 1, product: "test-product", rating: 4, comment: "x" }, 201),
    );
    await waitFor(
      () => expect(reviewCalls(fetchMock.mock.calls, "POST")).toHaveLength(1),
      WAIT,
    );
  });

  it("surfaces API validation errors in the confirmation modal", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementation(
        async (url: string | URL | Request, init?: RequestInit) => {
          const method = init?.method ?? "GET";
          if (String(url).includes("/api/search")) return json(searchResults());
          if (String(url).includes("/api/reviews") && method === "POST") {
            return json({ comment: ["متن نظر نامعتبر است."] }, 400);
          }
          return json(emptyPage());
        },
      );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderModal();
    await fillCreateForm(user);
    await user.click(screen.getByRole("button", { name: t.reviewsSubmit }));
    await user.click(
      screen.getByRole("button", { name: t.reviewsConfirmSubmit }),
    );

    expect(
      await screen.findByText("متن نظر نامعتبر است.", {}, WAIT),
    ).toBeInTheDocument();
    // The modal stays open so the user can retry or back out.
    expect(screen.getByText(t.reviewsConfirmTitle)).toBeInTheDocument();
  });

  it("blocks duplicate reviews for the same product", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementation(async (url: string | URL | Request) => {
        if (String(url).includes("/api/search")) return json(searchResults());
        return json({ ...emptyPage(), results: [reviewFixture()] });
      });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderModal();
    await fillCreateForm(user);
    await waitFor(() => expect(fetchMock).toHaveBeenCalled(), WAIT);

    await user.click(screen.getByRole("button", { name: t.reviewsSubmit }));

    expect(screen.getByText(t.reviewsDuplicateError)).toBeInTheDocument();
    expect(screen.queryByText(t.reviewsConfirmTitle)).not.toBeInTheDocument();
    expect(reviewCalls(fetchMock.mock.calls, "POST")).toHaveLength(0);
  });

  it("updates an existing review only after confirmation", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementation(async () =>
        json({ id: 21, product: "test-product", rating: 5, comment: "Nice" }),
      );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderModal({ mode: "edit", review: reviewFixture() });

    await user.click(
      screen.getByRole("radio", {
        name: t.reviewsRatingValue.replace("{value}", "5"),
      }),
    );
    await user.click(screen.getByRole("button", { name: t.reviewsSave }));

    expect(screen.getByText(t.reviewsConfirmTitle)).toBeInTheDocument();
    expect(reviewCalls(fetchMock.mock.calls, "PATCH")).toHaveLength(0);

    await user.click(
      screen.getByRole("button", { name: t.reviewsConfirmSubmit }),
    );

    await waitFor(() =>
      expect(reviewCalls(fetchMock.mock.calls, "PATCH")).toHaveLength(1),
      WAIT,
    );
    const patches = reviewCalls(fetchMock.mock.calls, "PATCH");
    expect(String(patches[0][0])).toContain("/api/reviews/21");
    expect(JSON.parse(String(patches[0][1]?.body))).toEqual({
      rating: 5,
      comment: "Old comment",
    });
  });
});
