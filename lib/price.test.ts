import { describe, expect, it } from "vitest";

import {
  formatBackendAmount,
  formatCartItemPrice,
  formatCartTotal,
  formatOrderAmount,
  formatVariantPrice,
  getCartItemLineTotal,
  getCartTotal,
  getVariantComparePrice,
  getVariantPrice,
  variantHasDisplayPrice,
} from "@/lib/price";
import type { Cart } from "@/types/cart";

const variant = {
  price: 3_550_000,
  compare_price: 4_000_000,
  price_usd: "12.20",
  compare_price_usd: "14.00",
};

const cart: Cart = {
  id: 1,
  token: "cart-token",
  total_price: 7_100_000,
  items: [
    {
      id: 1,
      sku: "SKU-1",
      slug: "coffee-1",
      image: null,
      quantity: 2,
      product_title: "Coffee 1",
      available_stock: 5,
      size: null,
      price: 3_550_000,
      compare_price: null,
      price_usd: "12.20",
      compare_price_usd: null,
    },
  ],
};

describe("locale-based price selection", () => {
  it("uses Toman backend fields for Persian", () => {
    expect(getVariantPrice(variant, "fa")).toBe(3_550_000);
    expect(getVariantComparePrice(variant, "fa")).toBe(4_000_000);
    expect(formatVariantPrice(variant, "fa")).toBe(
      new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 2 }).format(3_550_000),
    );
  });

  it("uses the backend USD fields for non-Persian locales", () => {
    for (const locale of ["en", "ar", "ru"] as const) {
      expect(getVariantPrice(variant, locale)).toBe("12.20");
      expect(getVariantComparePrice(variant, locale)).toBe("14.00");
      expect(variantHasDisplayPrice(variant, locale)).toBe(true);
    }
    expect(formatVariantPrice(variant, "en")).toBe("$12.20");
  });

  it("does not fall back to Toman when the USD price is missing", () => {
    const missingUsd = { price: 3_550_000, compare_price: 4_000_000 };
    expect(getVariantPrice(missingUsd, "en")).toBeUndefined();
    expect(variantHasDisplayPrice(missingUsd, "en")).toBe(false);
    expect(formatVariantPrice(missingUsd, "en")).toBeNull();
    expect(formatVariantPrice(missingUsd, "ar")).toBeNull();
    expect(variantHasDisplayPrice(missingUsd, "fa")).toBe(true);
  });

  it("formats USD amounts with locale-aware currency formatting", () => {
    expect(formatBackendAmount("10.90", "en")).toBe("$10.90");
    expect(formatBackendAmount("10.90", "ar")).toContain("US$");
    expect(formatBackendAmount(null, "en")).toBeNull();
  });
});

describe("cart currency helpers", () => {
  it("keeps the backend Toman total for Persian", () => {
    expect(getCartTotal(cart, "fa")).toBe(7_100_000);
    expect(formatCartTotal(cart, "fa")).toBe(
      new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 2 }).format(7_100_000),
    );
    expect(formatCartItemPrice(cart.items[0], "fa")).toBe(
      new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 2 }).format(3_550_000),
    );
  });

  it("uses USD item prices and derived USD totals for non-Persian locales", () => {
    expect(getCartItemLineTotal(cart.items[0], "en")).toBe(24.4);
    expect(getCartTotal(cart, "en")).toBe(24.4);
    expect(formatCartTotal(cart, "en")).toBe("$24.40");
  });

  it("returns null when any USD cart price is missing", () => {
    const partial: Cart = {
      ...cart,
      items: [
        ...cart.items,
        { ...cart.items[0], id: 2, sku: "SKU-2", price_usd: null },
      ],
    };
    expect(getCartTotal(partial, "en")).toBeNull();
    expect(formatCartTotal(partial, "en")).toBeNull();
    expect(formatCartItemPrice(partial.items[1], "ar")).toBeNull();
  });
});

describe("order currency helper", () => {
  it("keeps Toman formatting for Persian and marks non-Persian amounts unavailable", () => {
    expect(formatOrderAmount(150_000, "fa")).toBe(
      new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 2 }).format(150_000),
    );
    // Orders expose only Toman fields in the current backend contract.
    expect(formatOrderAmount(150_000, "en")).toBeNull();
    expect(formatOrderAmount(150_000, "ar")).toBeNull();
  });
});
