# Jolfa Coffee — Architecture

> Persian version: [ARCHITECTURE.fa.md](./ARCHITECTURE.fa.md)

## 1. Overview

Jolfa Coffee is a Next.js 15 App Router storefront with a same-origin Backend-for-Frontend (BFF). The repository is frontend-only: a separate DRF-style backend owns catalog data, prices, stock, carts, wishlist, accounts, addresses, orders, payments, editorial content, and product/post reviews and their moderation.

The rebrand preserved the BFF, session, cart, checkout, and payment behavior while replacing brand, routing, localization, theme, and presentation layers. The current storefront also includes the redesigned home page, quick add-to-cart from product cards, the editorial blog layout, and the reviews/comments system.

## 2. Technology stack

| Layer             | Choice                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------- |
| Framework         | Next.js `15.5.20` App Router, React 19, TypeScript strict                                |
| Styling           | Tailwind CSS v4, CSS custom properties, shadcn/ui on Base UI                             |
| Server state      | TanStack React Query v5 with centralized keys                                            |
| Forms             | react-hook-form + Zod                                                                    |
| UI motion / icons | Motion (home hero), Swiper coverflow carousel (reviews), Phosphor Icons and lucide-react |
| Audio             | `wavesurfer.js`                                                                          |
| Tests             | Vitest + jsdom + Testing Library (40 test files / 187 tests passing)                     |

No new dependency was added for i18n or themes.

## 3. Routing and localization

### Public routes

All customer-facing pages live under `app/[locale]/**` and are rendered once per locale:

- `/` (fa default, unprefixed), `/en`, `/ar`, `/ru`
- `/products`, `/products/[slug]`
- `/categories`, `/categories/[slug]`
- `/blog`, `/blog/[slug]`
- `/about`, `/contact-me`, `/order-guide`, `/terms`
- `/cart`, `/wishlist`, `/profile`, `/reviews`, `/login`, `/login/[phonenumber]`
- `/orders`, `/orders/[token]`, `/orders/result`, `/orders/[token]/result`

`middleware.ts` implements the locale policy:

- Supported locales: `fa` (default, unprefixed, RTL), `en` (LTR), `ar` (RTL), `ru` (LTR).
- Explicit `/fa/...` requests redirect (308) to unprefixed Persian URLs.
- Unprefixed public paths are internally rewritten to `/fa/...`; browser URLs remain clean.
- `/en`, `/ar`, `/ru` pass through and set the non-sensitive `jolfa-locale` cookie.
- Legacy `/store`, `/store/products/...`, `/store/categories/...`, `/store/cart`, `/store/wishlist`, `/store/orders/...` (including payment result aliases), `/store/order-guide`, `/product/:slug` URLs redirect to canonical paths.
- Unsupported locale-like prefixes (for example `/de/products`) are rewritten under the default tree, match `app/[locale]/[...rest]/page.tsx`, and return a localized 404 - never valid Persian content.
- Payment callbacks remain unprefixed. For `/orders/{token}/result` and `/orders/result`, middleware restores the last non-default locale from the `jolfa-locale` cookie; otherwise Persian default applies. Payment verification logic is untouched.
- `/api/*`, `/_next/*`, `/og`, `/sitemap.xml`, `/robots.txt`, `/favicon.ico`, `/icon.svg`, `/apple-icon.png`, `/jolfa-coffe/*`, `/assets/*`, `/generated/*` and any path whose last segment contains a file extension bypass locale rewriting.

### Locale configuration and dictionaries

- `lib/i18n/config.ts`: locale metadata (`nativeLabel`, `direction`, `urlPrefix`, `htmlLang`, `backendLang`, `ogLocale`).
- `lib/i18n/messages/{fa,en,ar,ru}.ts`: typed flat base UI dictionaries. `en`, `ar` and `ru` are checked by TypeScript against `keyof typeof fa`, enforcing key parity.
- `lib/i18n/messages/home/{fa,en,ar,ru}.ts`: home-page dictionaries typed through `HomeMessageKey`; merged with the base dictionaries in `lib/i18n/messages/index.ts`. The messages test enforces identical key sets and non-empty strings across all locales.
- `lib/i18n/routing.ts`: `stripLocalePrefix`, `localizedPath`, `switchLocalePath`.
- `lib/i18n/client.tsx`: `LocaleProvider` and `useI18n()` exposing `locale`, `direction`, `messages`, `t()`, `href()`, `formatNumber()` and `formatDate()`.
- `lib/i18n/server.ts`: translator helper for Server Components.
- `app/[locale]/layout.tsx` is the root layout and sets `<html lang dir>`, loads local and build-time self-hosted fonts, injects the theme bootstrap script, and wraps Providers (React Query, app state, locale, theme, loading) plus Toast.
- Language switching preserves the current path, slug and query string where the equivalent localized route exists.

### Backend localization contract

`lang` is sent only to endpoints where `docs/backend.yaml` documents it:

- Products list/detail and recommendations, categories list/detail, cart, wishlist, blog posts list/detail, posts sitemap, and all review endpoints (`/api/reviews/`, `/api/reviews/{id}/`, `/api/products/{slug}/reviews/`).
- `lib/store.ts`, `lib/blog-data.ts`, `lib/seo/sitemap.ts` add `lang` for server fetches.
- `lib/cart.ts`, `lib/wishlist.ts` and `services/reviews.service.ts` send `lang`; proxy route handlers forward it through `lib/backend-lang.ts`.
- Auth, addresses, locations, orders, gateways, audio, gallery, site schema and product/category sitemaps never receive `lang`.
- Backend responses/errors without a language contract are displayed verbatim; frontend-owned static copy is localized.

## 4. Design system and themes

- `app/globals.css` defines the current "Dark Premium - Balanced Premium" design system with light defaults and dark overrides. Brand palette: Navy `#111522`, Orange `#C44900` (hover `#A63E00`, active `#843200`, light `#F08A4F`, light hover `#F7A06C`), Platinum `#C7CAD2`, Obsidian `#0B0D14`, Navy Surface `#151927`, Elevated `#242938`, White `#FFFFFF`, Cool Gray `#F3F4F6`, Muted Gray `#777985`. The same values are exported as `BRAND_PALETTE` in `lib/brand.ts`.
- Semantic tokens cover `background`, `surface`, `surface-elevated`, `surface-hover`, `text`, `text-secondary`, `text-muted`, `text-inverse`, `border`, `border-strong`, `primary`, `accent`, `accent-hover`, `focus-ring`, `success`/`warning`/`error`, action rest/hover/active/disabled, secondary actions, link states, dual focus ring, feedback surfaces (success/warning/error/info), danger text/border, scrim and card/elevated shadows. Legacy aliases (`paper`, `paper-elevated`, `ink`, `ink-secondary`, `line`, `line-subtle`) map onto the current tokens for existing components.
- The shadcn token bridge (`background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring` and chart/sidebar tokens) maps onto the semantic tokens so Base UI components work in both themes.
- `lib/theme.tsx` provides `ThemeProvider` with `localStorage` key `jolfa-theme`, reads the bootstrap-applied theme on mount, and applies `data-theme` plus the `.dark` class. Storage failures fall back to the in-session document attribute. `lib/theme-script.ts` runs before hydration to avoid a wrong-theme flash.
- `components/ThemeToggle.tsx` is available in desktop and mobile navigation.
- Typography uses locale-aware stacks selected in `app/globals.css` via `html[lang]`: Persian and Arabic share the same local Persian faces (IRANSansXFaNum for body and Gofteh for display); English uses DM Sans for body and Playfair Display for display; Russian uses Manrope for both. The layout also loads local Instrument Serif, Anton, Inter and IranNastaliq faces for specific components. Google-hosted fonts are downloaded at build time and self-hosted by Next.js.
- `data-theme="dark"` and `.dark` are both supported; Tailwind's custom `dark` variant targets both.
- Home hero styles (`.home-hero*` and the `homeRise` entrance animation in `app/globals.css`) respect `prefers-reduced-motion`.

## 5. Backend communication

### BFF / same-origin proxy

`app/api/**/route.ts` proxies stateful operations:

- `lib/backend-client.ts`: `backendFetch` and `buildProxyHeaders`, including CSRF acquisition via `/api/auth/csrf/`, cookie forwarding, `X-CSRFToken`, `Referer` and multi-cookie forwarding.
- `utils/forwardSetCookie.ts` forwards each `Set-Cookie` header separately.
- `lib/api-client.ts` is the client JSON wrapper; it ensures CSRF for mutating requests, normalizes errors and keeps backend `detail` messages.
- `lib/api-fallback.ts` localizes frontend-owned fallback messages for BFF routes using the `jolfa-locale` cookie. Backend-authored messages are never rewritten.
- `lib/backend-client.ts` also maps timeout/abort failures to 504 and upstream/network failures to 502 while forwarding backend HTTP statuses and JSON bodies unchanged. `PATCH /api/auth/me` parses multipart profile updates with `request.formData()`, rebuilds a fresh `FormData` preserving field names and file metadata, and forwards it without copying the incoming `Content-Type` boundary or `Content-Length`.
- Auth: `/api/auth/login`, `/verify-otp` (backend `/api/auth/verify/`), `/logout`, `/me`, `/csrf`, `/bootstrap` (existing unused stub), `/addresses/get`, `/addresses/post`, `/addresses/[id]`, `/provinces`, `/provinces/[id]/cities`.
- Cart: `/api/cart`, `/api/cart/items`, `/api/cart/items/[sku]` (all forward documented `lang`).
- Wishlist: `/api/wishlist`, `/api/wishlist/items`, `/api/wishlist/items/[slug]` (all forward documented `lang`).
- Checkout/orders: `/api/checkout/gateways`, `/api/orders`, `/api/orders/[token]`, `/address`, `/cancel`, `/items`, `/items/[item_id]`, `/pay`.
- Reviews: `/api/reviews` (GET with documented `page`, `product`, `post`, `user` filters, and POST), `/api/reviews/[id]` (GET/PUT/PATCH/DELETE) and `/api/products/[slug]/reviews` (GET with `page`, `page_size`). All forward documented `lang` through `withBackendLang`.
- Public search bridge: `/api/search?q=&lang=` calls the documented backend products search by `title`/`slug`/`short_description`; it avoids direct browser-to-backend requests from the search dialog.
- Audio: `/api/audio?src=` streams only from the configured `NEXT_PUBLIC_BACKEND_BASE_URL` origin and supports Range requests.
- Revalidation: `/api/revalidate` (see SEO section).

### Server-side public fetching

`lib/store.ts` and `lib/blog-data.ts` fetch public data directly on the server with Next.js cache tags and `revalidate: 300`:

- Products list: `lang`, `category`, `featured`, `in_stock`, `ordering`, `page`, `page_size`, `search`. No collection parameter is ever sent.
- Product detail: `lang`, slug. The product page uses `fresh: true` (`cache: "no-store"`) for render data while metadata uses the cached 300-second tagged fetch. Collection fields returned by the backend are tolerated only as ignored boundary data.
- Recommended products (`getRecommendedProducts`): same documented category first, excluding the current slug, falling back to latest products; always fetched with `lang`.
- Categories list/detail: `lang`, ordering/page/page_size/search; category detail uses backend `image`, `image_dark`, `meta_tag`, hierarchy and product lists; paginated category products use `/products/?category=slug`.
- Blog list/detail: `lang`, ordering, featured, period, page, page_size, search; post language is respected in metadata/indexability. Next.js route params arrive percent-encoded for non-ASCII slugs, so `getPostBySlug` decodes the slug once before encoding it for the backend. Only a backend 404 produces `notFound()`; other upstream failures surface as errors. The blog detail page declares `revalidate = 3000`, while the data-layer tag cache remains 300 seconds plus on-demand revalidation.
- Home data: up to 8 featured products, 4 newest products, 6 categories and 3 latest posts; each fetch degrades gracefully to `null`.
- Server pages handle backend failures without breaking static generation: home/catalog/categories/blog show localized error/empty states; dynamic detail pages return localized not-found/error states.

## 6. State management

- React Query is owned by `lib/providers.tsx` (`retry: 1`, `staleTime: 30_000`, `refetchOnWindowFocus: false`).
- Query keys stay centralized in `lib/queryKeys.ts`: base keys (`cart`, `wishlist`, `orders`, `checkAuth`, `addresses`, `reviews`, `productReviews`, `postReviews`, ...) plus locale-aware keys `cartFor(locale)`, `wishlistFor(locale)`, `products.search(locale, query)`, `reviewsFor(locale)`, `productReviewsFor(locale, slug)` and `postReviewsFor(locale, slug)`. Prefix invalidation/removal behavior is preserved.
- `hooks/useReviews.ts` owns review queries and mutations: infinite pagination for the user's reviews, product reviews and post reviews; the signed-in user's own review per target; create, partial update and delete mutations that invalidate every review listing (dashboard, product, post) because moderation may return an edited review to `pending`.
- `hooks/useQuickAdd.ts` is shared by catalog cards (`components/ProductCard/QuickAddToCart.tsx`) and home product cards (`components/home/HomeProductCard.tsx`).
- `lib/app-state.tsx` remains a toast-only context. Theme and locale have focused providers; no new global store was introduced.

## 7. Preserved commerce behavior

The following contracts and flows remain functionally unchanged; only UI, tokens, localization and type/field presentation were updated:

- Phone + OTP authentication, session cookies, profile update, logout and address CRUD. The OTP UI remains five digits and resend continues through the existing login request; this was deliberately preserved rather than changing auth behavior.
- Guest cart with backend-issued `cart_token`, add/update/remove mutations, quantity handling and backend-calculated totals. UI shows unit prices and backend total without recalculating a selling price.
- Quick add-to-cart from product cards: if exactly one purchasable variant (in stock and priced) exists it is added directly with quantity 1; if several exist a size dialog opens; out-of-stock or `null`-price variants are disabled, and 400/404/409 responses toast the backend message and refresh server data.
- Wishlist remains member-gated (`useWishlist` enabled only with a confirmed `me`), matching `docs/backend.yaml`.
- Address selection/creation, order creation from cart, order list/detail, address updates, item quantity/removal APIs, cancellation, active gateway listing, payment initiation, full-page redirect to `redirect_url`, unprefixed backend callback, and authoritative order refetch on result pages.
- `useMembership` remains fail-closed.
- Order UI was aligned with the documented backend fields: `OrderItem` (`id`, `title`, `sku`, `options`, `quantity`, `unit_price`, `total_price`, `image`) and `OrderList` (`items_count`). Line totals use backend `total_price` and summaries use backend amounts.
- Duplicate legacy order result routes were removed; `/orders/[token]/result` is the single authoritative result page.

## 8. Reviews and comments

- Reviews are available for products and blog posts (`types/reviews.d.ts`); a backend `Review` belongs to exactly one target (`product` or `post`), and write payloads must send exactly one of `product` / `post`.
- Writing requires membership: guests see a login prompt with a `next` return path. One review per user per target is enforced client-side (early duplicate check) and by the backend; an existing review is shown with an edit action instead of a second form.
- Validation (`lib/reviews.ts`): rating 1-5, required non-empty trimmed comment, maximum 560 characters. Create is `POST /api/reviews`; edit is `PATCH /api/reviews/{id}` (only rating/comment change); delete is `DELETE /api/reviews/{id}`. Submissions are only sent after explicit confirmation in a confirmation dialog.
- Moderation: new and edited reviews return to `pending`. Only `approved` reviews render in the public product/post carousel; `/reviews` lists the signed-in user's own reviews with status badges (`pending`, `approved`, `rejected`) and edit/delete controls. Phone numbers are masked for display via `maskReviewerPhone`.
- Blog post comments respect the backend `allow_comments` flag and show a localized closed notice when disabled.
- The public carousel is a Swiper coverflow (`components/Reviews/ReviewCarousel.tsx`); `/reviews` is member-facing, `noindex`, and not listed in the sitemap or robots disallow list (robots already blocks the other private account routes).
- Structured data intentionally does not emit review or rating markup until the review moderation/SEO contract is confirmed.

## 9. Pricing boundary

`lib/price.ts` centralizes amount handling and locale-based currency selection:

- Persian (`fa`) displays the backend's local-currency `price` / `compare_price` / `total_price` fields as Toman using the existing `fa-IR` Persian number formatting.
- Non-Persian locales (`en`, `ar`, `ru`) display USD using the backend-provided `price_usd` / `compare_price_usd` fields formatted with `Intl.NumberFormat(locale, { style: "currency", currency: "USD" })`. No Toman-to-USD conversion or exchange rate exists on the frontend.
- Variant price selectors (`getVariantPrice`, `getVariantComparePrice`, `formatVariantPrice`, `variantHasDisplayPrice`) drive product cards, quick add, product detail, recommendations, mobile bar, home cards and search results consistently.
- Cart item prices use `price_usd` for non-Persian locales; the USD cart total sums the backend USD line amounts. Missing USD prices show localized `priceUnavailable` copy and block adding that variant to the cart instead of falling back to Toman or fabricating a price.
- Order endpoints currently document only Toman amount fields, so non-Persian order views render the localized unavailable state via `formatOrderAmount`. Order-gateway amount limits are not displayed.
- Product detail shows `compare_price`/`compare_price_usd` as a struck-through reference only when it is priced and greater than the selected price; no discount is fabricated.
- Home product cards may derive a display-only price per kilogram from the locale-specific backend variant price and package label (`lib/home-product.ts`); this never affects cart, order or backend pricing.
- Product structured data emits no `offers`, `price` or `priceCurrency` until the structured-data contract is confirmed.

## 10. Pages and content

- **Home**: `HomeHeader` (resolved logo assets, category dropdown built from the first six categories, search dialog, locale/theme switches, cart count, account menu), animated `HomeHero` using the factory image and coffee-bean artwork with reduced-motion support, trust bar (optional icon assets with icon fallbacks), categories, best-selling featured products (with minimum-order note), promo banner, new arrivals, "why choose" section, latest journal posts, accessible FAQ accordion (`#faq`), and newsletter block. The newsletter form validates email client-side but has no backend endpoint; it shows a localized unavailable notice linking to official Instagram. Home ships `WebPage` + `FAQPage` JSON-LD and localized empty/error states; no fabricated reviews, gallery or newsletter submission.
- **Products**: documented search/category/featured/stock/ordering/pagination, localized empty/error states.
- **Product detail**: category link/breadcrumb, localized backend content, gallery, variants, stock, locale-currency prices, compare price, audio teaser, wishlist, cart, attributes table when variant attributes exist, product reviews section, non-collection recommendations (same documented category, fallback latest products), recently viewed, safe structured data.
- **Categories**: localized list/detail, hierarchy, theme-aware `image_dark` selection, category products via catalog filter.
- **About Us**: redesigned localized page (hero, who/mission story sections, values, features, CTA) using the approved copy from all four dictionaries and factory imagery. Metadata marks only Persian (`fa`) indexable and sets alternates to `fa` pending official translation approval. Approved brand constants (including stats) live in `lib/brand.ts`; no address/map/contact is fabricated.
- **Blog listing**: editorial layout with featured hero + featured cards (`featured=true`), latest posts, weekly selection (`period=week`), and popular posts (`ordering=-view_count`), with empty/error states and listing JSON-LD.
- **Blog detail**: localized content, safe HTML sanitization (`lib/sanitize-html.ts`) before `dangerouslySetInnerHTML`, category label resolution (`lib/blog.ts`), related products, reviews/comments (respecting `allow_comments`), media gallery (images and video), localized metadata and `BlogPosting` JSON-LD.
- **Contact**: minimal informational page with only the verified Instagram account; no fake form, phone, address or trust seals.
- **Terms**: conservative notice that approved legal text is not yet available; no fabricated legal claims.
- **Order guide**: factual steps matching the current backend/UI order flow and domestic-only notice.
- **Reviews**: authenticated dashboard for the user's product/post reviews with create/edit/delete and moderation status.
- **Header/Footer**: standard site pages use `Navbar`/`Footer`; the home page uses `HomeHeader`/`HomeFooter`. Both expose search, theme and language controls, cart/account access and the official Instagram; home footer uses the brand navy palette. No legacy brand or third-party trust-seal links.

## 11. SEO and caching

- `lib/seo/site.ts`: canonical origin `https://jolfa-coffee.com` with env precedence (`NEXT_PUBLIC_SITE_URL` -> `NEXT_PUBLIC_REFERER` -> `NEXT_PUBLIC_FRONTEND_BASE_URL` -> production fallback), ignoring local hosts and legacy Adagio origins and promoting http to https; locale URL/alternate helpers and legacy canonical path normalization.
- `lib/seo/metadata.ts`: self-referencing canonical per locale, `hreflang` for supported equivalents, `x-default` (Persian when included; a single available locale otherwise), localized Open Graph locale, OG/Twitter images and article metadata. Backend `meta_tag.canonical_url` is normalized to the active locale path.
- `lib/seo/schema.ts`: Organization, WebSite, WebPage, FAQPage (home), BreadcrumbList, ItemList, Blog/BlogPosting, AboutPage, ProductGroup/Product without fabricated offers/ratings/reviews. No legacy brand address/contact/social data and no review/rating markup.
- `lib/seo/sitemap.ts` + `app/sitemap.ts`: localized public static pages, active products, categories and published posts; collections and `/reviews` excluded; posts fetched with documented `lang` and deduped by `language:slug`; localized alternates; 300-second fallback. About only includes Persian because non-Persian About is non-indexable.
- `app/robots.ts`: disallows `/api/` and login/profile/cart/wishlist/orders paths in all locales, references the canonical sitemap. `/reviews` relies on page-level `noindex` metadata.
- `app/og/route.tsx`: Jolfa-branded 1200x630 Open Graph image.
- `app/api/revalidate/route.ts`: preserves Bearer/`x-revalidate-secret` validation, 401/503/400 behavior, payload enum (`product`, `collection`, `category`, `post`, `all`, optional `slug` and `action`), cache tags (`sitemap`, entity, entity:slug, collection compatibility) and revalidates localized paths plus legacy aliases.
- `SEO_REVALIDATE_SECRET` remains server-only. Non-production `X-Robots-Tag: noindex, nofollow` header behavior is preserved in `next.config.ts`.
- Page-level caching: most public pages declare `revalidate = 300`; blog detail declares `revalidate = 3000`; product detail renders with `fresh: true` while metadata uses the tagged cache; `/api/revalidate` remains the authoritative invalidation path.

## 12. Media and configuration

- `next.config.ts` derives `images.remotePatterns` from `NEXT_PUBLIC_BACKEND_BASE_URL`; an additional media host pattern (`http://api.moonshiner.ir/media/**`) remains allow-listed for existing backend media. `output: "standalone"` is enabled.
- Audio proxy allows only the configured backend origin.
- Legacy redirects/rewrites moved from `next.config.ts` into `middleware.ts` so locale handling and redirects cannot conflict.
- `docker-compose.yml` maps `${FRONTEND_PORT:-3000}:3000` so the published host port is configurable without rebuilding; `SEO_REVALIDATE_SECRET` is passed at runtime.
- Legal/contact/map/translations and backend localization gaps remain external dependencies (see implementation plan).

## 13. Known unresolved dependencies

1. Backend USD fields are documented for product variants and cart items only; order amounts and gateway limits lack USD equivalents and therefore render unavailable in non-Persian locales. Final business wording for unavailable prices also remains to be confirmed.
2. Official approval of the localized About Us copy (all four locales have copy, but only Persian is currently indexable) and final approved domestic-only wording.
3. Official Jolfa contact details, physical address/map (if desired), legal texts, and order-guide/shipping policy text.
4. Backend `meta_tag`, `json_ld`, `breadcrumb_ld` and `/api/seo/site-schema/` content must be updated/confirmed for Jolfa Coffee and supported currency before production SEO acceptance; structured data currency cannot be emitted until then.
5. Backend localization gaps on non-`lang` endpoints and backend error localization policy.
6. Whether blog posts have one language per slug or translated equivalents; current behavior requests with `lang`, canonicalizes/indexes according to returned `post.language` when present, and allows shared product/category slugs across locales.
7. Review moderation/SEO policy: whether approved reviews should later be exposed as structured data, and whether `/reviews` should also be added to robots disallow.
