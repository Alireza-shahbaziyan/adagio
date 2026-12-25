# Contract: Backend Integration

**Feature**: Jolfa Coffee storefront | **Source of truth**: `docs/backend.yaml`, `docs/seo-revalidation.md` | **Branch**: `jolfa-coffee`

This contract summarizes how the existing frontend/BFF talks to the backend during the Jolfa transformation. It adds no endpoints, request fields, response fields, or capabilities. Any mismatch/ambiguity must be raised as an open decision (spec UQ/D items) instead of implemented as an assumption.

## 1. Architecture invariants

- Keep `NEXT_PUBLIC_BACKEND_BASE_URL` (`utils/getURL.ts`) as backend base; never expose server-only secrets (`SEO_REVALIDATE_SECRET`) to browser code.
- Stateful/authenticated traffic stays on same-origin Route Handlers under `app/api/**`; preserve:
  - cookie forwarding from incoming request to backend and `Set-Cookie` forwarding to browser (`utils/forwardSetCookie.ts`, `lib/backend-client.ts`);
  - CSRF acquisition via `/api/auth/csrf/` and `X-CSRFToken` for mutating methods (`lib/api-client.ts`, `lib/backend-client.ts`);
  - `Referer` header behavior from existing env (`NEXT_PUBLIC_REFERER`/`NEXT_PUBLIC_FRONTEND_BASE_URL`);
  - no payment/session credentials in browser storage; backend-authoritative auth/ownership/payment status.
- Public catalog data remains direct server-side fetch with Next.js cache/tags (`lib/store.ts`, `lib/seo/sitemap.ts`), extended for locale/`lang`; do not replace with a new API client/proxy layer.
- API routes remain unprefixed (`/api/*`); localized page routes do not move or duplicate API routes.

## 2. Endpoint usage and localization parameters

| Module | Frontend uses | `lang`? | Notes |
|---|---|---|---|
| Auth | `POST /api/auth/login/`, `POST /api/auth/resend/`, `POST /api/auth/verify/`, `POST /api/auth/logout/`, `GET/PATCH /api/auth/me/`, `GET /api/auth/csrf/` | **No** | Preserve phone/OTP, cookies/CSRF, membership fail-closed behavior. Proxy paths stay same-origin (e.g., `/api/auth/verify-otp` → backend `/api/auth/verify/`). Do not localize backend strings as if contract had `lang`. |
| Addresses / locations | `/api/auth/addresses/`, `/api/auth/addresses/{id}/`, `/api/auth/provinces/`, `/api/auth/provinces/{id}/cities/`, `/api/auth/cities/` | **No** | Preserve address CRUD, province/city normalization at boundary; existing split frontend proxy paths (`addresses/get`, `addresses/post`) preserved unless route cleanup proves safe. No country/international fields. |
| Cart | `GET /api/cart/`, `POST /api/cart/items/`, `PATCH/DELETE /api/cart/items/{sku}/` | **Yes** (all cart endpoints per OpenAPI) | Guest `cart_token` cookie preserved. Frontend BFF routes (`app/api/cart/*`) forward documented `lang` query parameter from request to backend; do not alter methods/bodies/responses. Cart calculations/totals unchanged. |
| Wishlist | `GET /api/wishlist/`, `POST /api/wishlist/items/`, `DELETE /api/wishlist/items/{slug}/` | **Yes** | Required `cookieAuth` per OpenAPI. Preserve current member-gated behavior (`useWishlist` enabled only with `me`) until UQ-010 confirms; forward `lang` where documented without changing auth/cookie behavior. |
| Products | `GET /api/products/` params `category`, `featured`, `in_stock`, `lang`, `ordering`, `page`, `page_size`, `search` | **Yes** | Remove `collections` usage from frontend. Only active backend products. Do not invent price/attribute filters. Ordering values documented: `created_at`, `published_at`, `title`, `price` with optional `-`. |
| Product detail | `GET /api/products/{slug}/` params `lang`, `slug` | **Yes** | Render documented fields; ignore `collections`/collections fields; no invented specs; null `price`/`compare_price` handled only per UQ-003/UQ-004 decisions. |
| Reviews | `GET /api/products/{slug}/reviews/`; `/api/reviews/` CRUD | **Yes** | Backend capability documented; no dedicated storefront review UI identified. Preserve any existing surface; do not create new UI without approval (UQ-005). |
| Categories | `GET /api/categories/`, `GET /api/categories/{slug}/` params `lang`, `ordering`, `page`, `page_size`, `search` | **Yes** | Render localized category fields, hierarchy, `image`/`image_dark` theme selection; category products via documented `/api/products/?category={slug}` pagination; nested detail products not documented as paginated. |
| Orders | `GET/POST /api/orders/`; `GET /api/orders/{token}/`; `PATCH .../address/`; `POST .../cancel/`; `POST .../items/`; `PATCH/DELETE .../items/{item_id}/` | **No** | Required cookieAuth. Preserve all request bodies (`address_id`, `customer_note`, `quantity`, etc.), statuses, amounts, lifecycle, invoice display semantics. No new statuses/international checkout. |
| Checkout/payments | `GET /api/checkout/gateways/`, `POST /api/orders/{token}/pay/`, `GET/POST /api/payments/callback/{gateway_origin}/` | **No** | Preserve gateway list fields/auto-selection, `redirect_url` full browser redirect, callback handling/refetch authoritative order status, no credentials exposed, no new payment methods. |
| Blog/posts | `GET /api/blog/posts/`, `GET /api/blog/posts/{slug}/` params include `lang`, `page`, `search`, etc. | **Yes** | Pass active `lang`; preserve content rendering and metadata; remove Collections CTA; post language/slug policy UQ-011. |
| Audio | `GET /api/audios/` etc.; product `audio` field; existing `/api/audio` proxy | **No** | Preserve product audio teaser/proxy; render metadata verbatim; no false localization. |
| Gallery | `GET /api/gallery/customers/` | **No** | Preserve homepage customer gallery; backend fields verbatim; localize static labels only. |
| Footer badges | `GET /core/footer-badges/` (note path is not `/api/...`) | **No** | Required cookieAuth; no current frontend usage identified; do not invent public usage; preserve only if existing approved usage exists. |
| SEO/sitemap | `GET /api/seo/site-schema/`; `GET /api/seo/sitemap/{products|categories|posts}/` | Posts sitemap **Yes** (`lang`); product/category sitemap **No** | Collections sitemap excluded from frontend use. Parse array or paginated response per `lib/seo/sitemap.ts`/`docs/seo-revalidation.md`; preserve 300s cache fallback/tags. `GET /api/seo/sitemap/collections/` must not be called for UI/sitemap. |
| Revalidation | `POST /api/revalidate` (frontend route defined in `docs/seo-revalidation.md`) | N/A | Bearer `SEO_REVALIDATE_SECRET` (server-only); 401 missing/invalid; 503 unconfigured; payload types `product|collection|category|post|all`, optional slug/action; keep existing cache tags/path behavior and extend path invalidation to localized paths; collection payload accepted for compatibility without exposing Collections UI. |
| Bot/Torob | `/api/bot/*`, `/api/blog/bot/*`, `/api/torob_api/*` | N/A | Backend-only; must never be called from storefront/frontend code. |

## 3. Localization gaps (preserve constraints; no invented backend capabilities)

- `lang` is documented only on products list/detail, product reviews/reviews, categories, cart, wishlist, blog posts, and posts sitemap (Collections out of scope).
- `lang` is **not** documented on auth, addresses, provinces/cities, orders/order edits, checkout gateways, payment callbacks, audios, gallery, footer badges, site schema, product/category sitemaps, or errors.
- Backend error shape is `ErrorResponse { detail: string }`; no documented locale parameter. Display backend business errors as received when present; frontend-owned generic/validation messages are localized; exact mixed-language/error policy remains UQ-009.
- Do not use `Accept-Language` as a backend localization mechanism.
- Do not translate/paraphrase backend dynamic content; do not invent fields such as currency code, localized slugs, international address/country, shipping/tax, product specifications, or review localizations.

## 4. Preservation tests (future implementation)

- Existing route tests must continue passing (auth logout, order cancel/pay, revalidation, API client, variant/payment utils, SEO tests) with intentional updates only for Jolfa locale/brand/SEO contract.
- New proxy tests must verify `lang` forwarding on cart/wishlist without losing Cookie/Set-Cookie/X-CSRFToken/Referer behavior and without changing response status/body semantics.
- New catalog tests must verify removed collection usage and documented `lang`/filter/pagination parameter usage; no undocumented parameters.
- No test or production code may call Collections storefront APIs or bot/Torob endpoints.

## 5. Out-of-scope boundaries

No backend modifications; no new payment methods; no international checkout/shipping/payment/tax; no new pricing/currency engine; no B2B/wholesale/MOQ/account approval/quotes; no new order statuses/workflows; no Collections UI/routes/sitemap/recommendations; no environment-variable changes in planning/implementation scope except separately approved tasks.
