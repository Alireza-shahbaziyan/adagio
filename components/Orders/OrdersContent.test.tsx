import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import OrdersContent from "@/components/Orders/OrdersContent";
import { AppStateProvider } from "@/lib/app-state";
import { formatNumber } from "@/lib/i18n/format";
import { LocaleProvider } from "@/lib/i18n/client";
import { getMessages } from "@/lib/i18n/messages";
import { formatBackendAmount } from "@/lib/price";
import type { OrderListItem, OrdersListResponse } from "@/types/checkout";

const t = getMessages("fa");

// UserEvent-driven flows need headroom on loaded CI runners.
vi.setConfig({ testTimeout: 30_000 });
const WAIT = { timeout: 15_000 };

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(""),
}));

vi.mock("@/components/Navbar/Navbar", () => ({
  default: () => <div data-testid="navbar" />,
}));
vi.mock("@/components/Footer", () => ({
  default: () => <div data-testid="footer" />,
}));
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

function orderItem(overrides: Partial<OrderListItem> = {}): OrderListItem {
  return {
    token: "token-1",
    order_number: "12345",
    status: "paid",
    shipping_status: "shipped",
    total_amount: 150_000,
    items_count: 2,
    is_payable: false,
    is_expired: false,
    expires_at: "2026-03-01T00:00:00Z",
    created_at: "2026-02-01T00:00:00Z",
    ...overrides,
  };
}

function page(
  results: OrderListItem[],
  next: string | null = null,
): OrdersListResponse {
  return { count: results.length, next, previous: null, results };
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function renderOrders() {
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
          <OrdersContent />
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

describe("OrdersContent (dashboard orders)", () => {
  it("shows order number, payment and shipping statuses and totals", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async () =>
        json(
          page([
            orderItem(),
            orderItem({
              token: "token-2",
              order_number: "67890",
              status: "pending_payment",
              shipping_status: "pending",
              total_amount: 99_000,
              items_count: 1,
            }),
          ]),
        ),
      ),
    );

    renderOrders();

    expect(await screen.findByText(/12345/, {}, WAIT)).toBeInTheDocument();
    expect(screen.getByText(/67890/)).toBeInTheDocument();

    // Payment/order status and shipping status are both shown, localized,
    // inside their order rows (the filter chips reuse the payment labels).
    const firstRow = within(screen.getByRole("link", { name: /12345/ }));
    expect(firstRow.getByText(t.ordersStatusPaid)).toBeInTheDocument();
    expect(firstRow.getByText(t.ordersShippingStatusShipped)).toBeInTheDocument();
    const secondRow = within(screen.getByRole("link", { name: /67890/ }));
    expect(secondRow.getByText(t.ordersStatusPendingPayment)).toBeInTheDocument();
    expect(secondRow.getByText(t.ordersShippingStatusPending)).toBeInTheDocument();

    // Totals and item counts use the backend values.
    expect(
      screen.getByText(formatBackendAmount(150_000, "fa") ?? ""),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        t.ordersItemCount.replace("{count}", formatNumber(2, "fa")),
      ),
    ).toBeInTheDocument();

    // Rows link to the order details view.
    expect(screen.getByRole("link", { name: /12345/ })).toHaveAttribute(
      "href",
      "/orders/token-1",
    );
  });

  it("renders the empty state without orders", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => json(page([]))));

    renderOrders();

    expect(await screen.findByText(t.ordersEmptyTitle)).toBeInTheDocument();
    expect(screen.getByText(t.ordersEmptyDesc)).toBeInTheDocument();
  });

  it("handles load errors with a retry action", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockImplementation(async () => json(page([orderItem()])));
    vi.stubGlobal("fetch", fetchMock);

    renderOrders();

    expect(await screen.findByText(t.ordersLoadErrorTitle)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: t.retry }));

    expect(await screen.findByText(/12345/, {}, WAIT)).toBeInTheDocument();
  });

  it("loads further pages through the load-more control", async () => {
    const fetchMock = vi.fn().mockImplementation(async (url: string | URL | Request) => {
      if (String(url).includes("page=2")) {
        return json(page([orderItem({ token: "token-2", order_number: "67890" })]));
      }
      return json(
        page([orderItem()], "https://api.example.com/api/orders?page=2"),
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    renderOrders();

    expect(await screen.findByText(/12345/, {}, WAIT)).toBeInTheDocument();
    expect(screen.queryByText(/67890/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: t.ordersLoadMore }));

    await waitFor(() => expect(screen.getByText(/67890/)).toBeInTheDocument(), WAIT);
    // Both pages are listed together and the control disappears at the end.
    expect(screen.getByText(/12345/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t.ordersLoadMore })).not.toBeInTheDocument();
    expect(fetchMock.mock.calls.length).toBeGreaterThanOrEqual(2);
  });
});
