import type { Locale } from "@/lib/i18n/config";

export type BackendAmount = number | string | null | undefined;

/** Currency used to present prices for each locale. */
export type DisplayCurrency = "IRT" | "USD";

/**
 * Persian displays the backend's local-currency amounts (Iranian Toman).
 * Every other locale displays the backend-provided USD amounts.
 */
export function getDisplayCurrency(locale: Locale): DisplayCurrency {
  return locale === "fa" ? "IRT" : "USD";
}

/**
 * Parses a backend-supplied amount without altering its numeric meaning.
 * Returns null for missing, empty, NaN, or non-finite values.
 */
export function parseBackendAmount(value: BackendAmount): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" && value.trim() === "") return null;

  const parsed = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

function formatTomanAmount(amount: number): string {
  try {
    return new Intl.NumberFormat("fa-IR", {
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return String(amount);
  }
}

function formatUsdAmount(amount: number, locale: Locale): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

/**
 * Formats a backend amount that is already expressed in the active locale's
 * display currency: Toman (`price`, `compare_price`, `total_price`) for `fa`
 * and USD (`price_usd`, `compare_price_usd`) for every non-Persian locale.
 *
 * Callers must pass the locale-specific field; this function never converts
 * between Toman and USD and never applies an exchange rate.
 */
export function formatBackendAmount(value: BackendAmount, locale: Locale): string | null {
  const amount = parseBackendAmount(value);
  if (amount === null) return null;

  return locale === "fa" ? formatTomanAmount(amount) : formatUsdAmount(amount, locale);
}

export function hasUsablePrice(value: BackendAmount): boolean {
  return parseBackendAmount(value) !== null;
}

export interface PricedVariantFields {
  price?: BackendAmount;
  compare_price?: BackendAmount;
  price_usd?: BackendAmount;
  compare_price_usd?: BackendAmount;
}

/** Raw variant price in the active locale's display currency. */
export function getVariantPrice(
  variant: PricedVariantFields | null | undefined,
  locale: Locale,
): BackendAmount {
  if (!variant) return null;
  return getDisplayCurrency(locale) === "IRT" ? variant.price : variant.price_usd;
}

/** Raw variant compare/strikethrough price in the active display currency. */
export function getVariantComparePrice(
  variant: PricedVariantFields | null | undefined,
  locale: Locale,
): BackendAmount {
  if (!variant) return null;
  return getDisplayCurrency(locale) === "IRT"
    ? variant.compare_price
    : variant.compare_price_usd;
}

/** Whether the variant has a usable price in the active locale's currency. */
export function variantHasDisplayPrice(
  variant: PricedVariantFields | null | undefined,
  locale: Locale,
): boolean {
  return parseBackendAmount(getVariantPrice(variant, locale)) !== null;
}

export function formatVariantPrice(
  variant: PricedVariantFields | null | undefined,
  locale: Locale,
): string | null {
  return formatBackendAmount(getVariantPrice(variant, locale), locale);
}

export function formatVariantComparePrice(
  variant: PricedVariantFields | null | undefined,
  locale: Locale,
): string | null {
  return formatBackendAmount(getVariantComparePrice(variant, locale), locale);
}

export interface CartItemPriceFields {
  price?: BackendAmount;
  price_usd?: BackendAmount;
  quantity?: number | null;
}

export interface CartPriceFields {
  total_price?: BackendAmount;
  items?: readonly CartItemPriceFields[] | null;
}

/** Raw cart item unit price in the active locale's display currency. */
export function getCartItemPrice(
  item: CartItemPriceFields | null | undefined,
  locale: Locale,
): BackendAmount {
  if (!item) return null;
  return getDisplayCurrency(locale) === "IRT" ? item.price : item.price_usd;
}

export function formatCartItemPrice(
  item: CartItemPriceFields | null | undefined,
  locale: Locale,
): string | null {
  return formatBackendAmount(getCartItemPrice(item, locale), locale);
}

/**
 * Line subtotal derived from the locale-specific backend unit price and the
 * item quantity. Returns null when that currency's price is missing.
 */
export function getCartItemLineTotal(
  item: CartItemPriceFields | null | undefined,
  locale: Locale,
): number | null {
  if (!item) return null;
  const unitPrice = parseBackendAmount(getCartItemPrice(item, locale));
  const quantity = item.quantity;
  if (
    unitPrice === null ||
    typeof quantity !== "number" ||
    !Number.isFinite(quantity) ||
    quantity <= 0
  ) {
    return null;
  }
  return unitPrice * quantity;
}

export function formatCartItemLineTotal(
  item: CartItemPriceFields | null | undefined,
  locale: Locale,
): string | null {
  return formatBackendAmount(getCartItemLineTotal(item, locale), locale);
}

/**
 * Cart total in the active locale's display currency.
 *
 * Persian keeps using the backend-calculated `total_price` (Toman). For USD,
 * the cart endpoint only exposes per-item `price_usd`, so the total is the
 * sum of the backend USD line amounts; if any item lacks a USD price the
 * total is unavailable rather than fabricated or converted from Toman.
 */
export function getCartTotal(
  cart: CartPriceFields | null | undefined,
  locale: Locale,
): number | null {
  if (!cart) return null;

  if (getDisplayCurrency(locale) === "IRT") {
    return parseBackendAmount(cart.total_price);
  }

  const items = cart.items ?? [];
  if (items.length === 0) return 0;

  let total = 0;
  for (const item of items) {
    const lineTotal = getCartItemLineTotal(item, locale);
    if (lineTotal === null) return null;
    total += lineTotal;
  }

  return Math.round((total + Number.EPSILON) * 100) / 100;
}

export function formatCartTotal(
  cart: CartPriceFields | null | undefined,
  locale: Locale,
): string | null {
  return formatBackendAmount(getCartTotal(cart, locale), locale);
}

/**
 * Formats an order amount. Order endpoints currently document only Toman
 * amounts (no USD fields), so non-Persian locales receive null and render the
 * localized unavailable state instead of mislabelling Toman values as USD.
 */
export function formatOrderAmount(value: BackendAmount, locale: Locale): string | null {
  if (locale !== "fa") return null;
  return formatBackendAmount(value, locale);
}
