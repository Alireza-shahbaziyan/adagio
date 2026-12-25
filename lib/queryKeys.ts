import type { Locale } from "@/lib/i18n/config";

export const queryKeys = {
  otp: [""],
  cart: ["cart"] as const,
  cartFor: (locale: Locale) => ["cart", locale] as const,
  products: {
    search: (locale: Locale, query: string) =>
      ["products", "search", locale, query] as const,
  },
  checkAuth: ["checkAuthStatus"] as const,
  bootstrap: ["bootstrap"] as const,
  wishlist: ["wishlist"] as const,
  wishlistFor: (locale: Locale) => ["wishlist", locale] as const,
  addresses: ["addresses"] as const,
  provinces: ["provinces"] as const,
  cities: (provinceId: number) => ["cities", provinceId] as const,
  gateways: ["gateways"] as const,
  orders: ["orders"] as const,
  logout: ["logout-in-navbar"] as const,
  order: (token: string) => ["orders", token] as const,
  reviews: ["reviews"] as const,
  reviewsFor: (locale: Locale) => ["reviews", locale] as const,
  productReviews: ["productReviews"] as const,
  productReviewsFor: (locale: Locale, slug: string) =>
    ["productReviews", locale, slug] as const,
  postReviews: ["postReviews"] as const,
  postReviewsFor: (locale: Locale, slug: string) =>
    ["postReviews", locale, slug] as const,
};
