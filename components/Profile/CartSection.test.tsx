import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import CartSection from "@/components/Profile/CartSection";
import { AppStateProvider } from "@/lib/app-state";
import { LocaleProvider } from "@/lib/i18n/client";
import { formatNumber } from "@/lib/i18n/format";
import { getMessages } from "@/lib/i18n/messages";
import { formatBackendAmount } from "@/lib/price";
import { queryKeys } from "@/lib/queryKeys";
import type { Cart, CartItem } from "@/types/cart";

const t = getMessages("fa");
const amount = (value: number) => formatBackendAmount(value, "fa") ?? "";
const count = (value: number) => formatNumber(value, "fa");

// Async lookups need headroom on loaded CI runners.
vi.setConfig({ testTimeout: 30_000 });
const WAIT = { timeout: 15_000 };

function makeItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    id: 1,
    sku: "SKU-M",
    slug: "classic-shirt",
    image: null,
    quantity: 2,
    product_title: "پیراهن مردانه کلاسیک",
    available_stock: 5,
    size: "M",
    price: 1000,
    compare_price: null,
    ...overrides,
  };
}

function makeCart(items: CartItem[], total: number): Cart {
  return {
    id: 5,
    token: "cart-token",
    items,
    total_price: total,
  };
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function renderSection(cart: Cart | null) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  const fetchMock = vi.fn().mockImplementation(async () =>
    cart ? json(cart) : new Response(null, { status: 500 }),
  );
  vi.stubGlobal("fetch", fetchMock);

  render(
    <QueryClientProvider client={queryClient}>
      <LocaleProvider locale="fa" messages={t}>
        <AppStateProvider>
          <CartSection />
        </AppStateProvider>
      </LocaleProvider>
    </QueryClientProvider>,
  );

  return { queryClient, fetchMock };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("CartSection (dashboard cart)", () => {
  it("renders an empty state when the cart has no items", async () => {
    renderSection(makeCart([], 0));

    expect(await screen.findByText(t.cartEmptyTitle, {}, WAIT)).toBeInTheDocument();
    expect(screen.getByText(t.cartEmptyDesc)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t.cartGoShop })).toHaveAttribute(
      "href",
      "/products",
    );
  });

  it("shows item name, option, quantity, unit price, subtotal and total", async () => {
    renderSection(
      makeCart(
        [
          makeItem(),
          makeItem({
            id: 2,
            sku: "SKU-L",
            size: null,
            quantity: 1,
            price: 2500,
            product_title: "محصول دوم",
          }),
        ],
        4500,
      ),
    );

    expect(
      await screen.findByText("پیراهن مردانه کلاسیک", {}, WAIT),
    ).toBeInTheDocument();
    expect(screen.getByText("محصول دوم")).toBeInTheDocument();

    // Variant/option line.
    expect(
      screen.getByText(t.cartOptionLabel.replace("{value}", "M")),
    ).toBeInTheDocument();

    // Quantity and unit price of the first item (2 × 1000 → 2000 subtotal).
    expect(
      screen.getByText(
        `${t.cartItemQuantity}: ${count(2)} · ${t.cartUnitPrice}: ${amount(1000)}`,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(amount(2000))).toBeInTheDocument();
    expect(screen.getByText(amount(2500))).toBeInTheDocument();

    // Cart total comes from the backend value.
    expect(screen.getByText(t.cartTotal)).toBeInTheDocument();
    expect(screen.getByText(amount(4500))).toBeInTheDocument();

    // Navigation to the existing cart / checkout flow.
    expect(
      screen.getByRole("link", { name: t.profileCartGoToCart }),
    ).toHaveAttribute("href", "/cart");
    // Product name links to its product page.
    expect(
      screen.getByRole("link", { name: "پیراهن مردانه کلاسیک" }),
    ).toHaveAttribute("href", "/products/classic-shirt");
  });

  it("stays synchronized when the cart cache changes elsewhere", async () => {
    const { queryClient } = renderSection(makeCart([makeItem()], 2000));

    // Line subtotal and cart total both show 2000 initially.
    expect((await screen.findAllByText(amount(2000), {}, WAIT)).length).toBe(2);

    // Simulate a quantity change made through the existing cart mutations
    // (the same query cache shared with the full cart page).
    queryClient.setQueryData(
      queryKeys.cartFor("fa"),
      makeCart([makeItem({ quantity: 3 })], 3000),
    );

    await waitFor(
      () =>
        expect(
          screen.getByText(
            `${t.cartItemQuantity}: ${count(3)} · ${t.cartUnitPrice}: ${amount(1000)}`,
          ),
        ).toBeInTheDocument(),
      WAIT,
    );
    // Line subtotal and cart total both reflect the new value.
    expect(screen.getAllByText(amount(3000))).toHaveLength(2);
  });

  it("handles load errors with a retry action", async () => {
    const { fetchMock } = renderSection(null);

    expect(await screen.findByText(t.cartLoadErrorTitle, {}, WAIT)).toBeInTheDocument();

    fetchMock.mockImplementation(async () => json(makeCart([makeItem()], 2000)));
    fireEvent.click(screen.getByRole("button", { name: t.retry }));

    expect(
      await screen.findByText("پیراهن مردانه کلاسیک", {}, WAIT),
    ).toBeInTheDocument();
  });
});
