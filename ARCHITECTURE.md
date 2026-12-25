# Jolfa Coffee — Architecture

> Persian version: [ARCHITECTURE.fa.md](./ARCHITECTURE.fa.md)

## 1. Overview

Jolfa Coffee is a Next.js 15 App Router storefront with a same-origin Backend-for-Frontend (BFF). The repository is frontend-only: a separate DRF-style backend owns catalog data, prices, stock, carts, wishlist, accounts, addresses, orders, payments and editorial content.

The rebrand preserved the BFF, session, cart, checkout and payment behavior while replacing brand, routing, localization, theme and presentation layers.

## 2. Technology stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js `15.5.20` App Router, React 19, TypeScript strict |
| Styling | Tailwind CSS v4, CSS custom properties, shadcn/ui on Base UI |
| Server state | TanStack React Query v5 with centralized keys |
| Forms | react-hook-form + Zod |
| Icons / audio | lucide-react, `wavesurfer.js` |
| Tests (existing) | Vitest + jsdom + Testing Library |

No new dependency was added for i18n or themes.

## 3. Routing and localization

### Public routes

All customer-facing pages live under `app/[locale]/**` and are rendered once per locale:

- `/` (fa default, unprefixed), `/en`, `/ar`, `/ru`
- `/products`, `/products/[slug]`
- `/categories`, `/categories/[slug]`
- `/blog`, `/blog/[slug]`
- `/about`, `/contact-me`, `/order-guide`, `/terms`
- `/cart`, `/wishlist`, `/profile`, `/login`, `/login/[phonenumber]`
- `/orders`, `/orders/[token]`, `/orders/result`, `/orders/[token]/result`

`middleware.ts` implements the locale policy:

- Supported locales: `fa` (default, unprefixed, RTL), `en` (LTR), `ar` (RTL), `ru` (LTR).
- Explicit `/fa/...` requests redirect (308) to unprefixed Persian URLs.
- Unprefixed public paths are internally rewritten to `/fa/...`; browser URLs remain clean.
- `/en`, `/ar`, `/ru` pass through and set the non-sensitive `jolfa-locale` cookie.
- Legacy `/store`, `/store/products/...`, `/store/categories/...`, `/store/cart`, `/store/wishlist`, `/store/orders/...`, `/store/order-guide`, `/product/:slug` URLs redirect to canonical paths.
- Unsupported locale-like prefixes (for example `/de/products`) are rewritten under the default tree, match `app/[locale]/[...rest]/page.tsx`, and return a localized 404 - never valid Persian content.
- Payment callbacks remain unprefixed. For `/orders/{token}/result` and `/orders/result`, middleware restores the last non-default locale from the `jolfa-locale` cookie; otherwise Persian default applies. Payment verification logic is untouched.
- `/api/*`, `/_next/*`, `/og`, `/sitemap.xml`, `/robots.txt`, static brand assets and files with extensions bypass locale rewriting.

### Locale configuration and dictionaries

- `lib/i18n/config.ts`: locale metadata (`nativeLabel`, `direction`, `urlPrefix`, `htmlLang`, `backendLang`, `ogLocale`).
- `lib/i18n/messages/{fa,en,ar,ru}.ts`: typed flat UI dictionaries. `en`, `ar` and `ru` are checked by TypeScript against `keyof typeof fa`, enforcing key parity.
- `lib/i18n/routing.ts`: `stripLocalePrefix`, `localizedPath`, `switchLocalePath`.
- `lib/i18n/client.tsx`: `LocaleProvider` and `useI18n()` exposing `locale`, `direction`, `t()`, `href()`, `formatNumber()` and `formatDate()`.
- `lib/i18n/server.ts`: translator helper for Server Components.
- `app/[locale]/layout.tsx` is the root layout and sets `<html lang dir>`, loads local fonts, injects the theme bootstrap script and wraps providers.
- Language switching preserves the current path, slug and query string where the equivalent localized route exists.

### Backend localization contract

`lang` is sent only to endpoints where `docs/backend.yaml` documents it:

- Products list/detail, categories list/detail, cart, wishlist, blog posts list/detail, posts sitemap and product reviews/reviews (where used).
- `lib/store.ts`, `lib/blog-data.ts`, `lib/seo/sitemap.ts` add `lang` for server fetches.
- `lib/cart.ts`, `lib/wishlist.ts` send `lang`; proxy route handlers forward it through `lib/backend-lang.ts`.
- Auth, addresses, locations, orders, gateways, audio, gallery, site schema and product/category sitemaps never receive `lang`.
- Backend responses/errors without a language contract are displayed verbatim; frontend-owned static copy is localized.

## 4. Design system and themes

- `app/globals.css` defines the approved Jolfa palette (`Navy #08063A`, `Orange #C44900`, `Burgundy #43031F`, `White #FFFFFF`, `Black #000000`, `Green #183A37`, `Cream #EFD6AC`, `Turquoise #ABE6DF`).
- Light and Dark semantic tokens follow `specs/001-jolfa-coffee-storefront/contracts/design-system.md`: `paper`, `paper-elevated`, `ink`, `ink-secondary`, `line`, `line-subtle`, action rest/hover/active/disabled, secondary actions, links, dual focus ring, success/warning/error/info feedback, danger text/border and scrim.
- The shadcn token bridge (`background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`) maps onto the semantic tokens so Base UI components work in both themes.
- `lib/theme.tsx` provides `ThemeProvider` with `localStorage` key `jolfa-theme`, system-scheme default, light fallback and storage-failure fallback. `lib/theme-script.ts` runs before hydration to set `data-theme` and the `.dark` class, avoiding a wrong-theme flash.
- `components/ThemeToggle.tsx` is available in desktop and mobile navigation.
- Typography uses existing local fonts with locale-aware stacks: Persian/Arabic use IRANSansXFaNum/Gofteh (system fallback for Arabic glyph coverage), English uses Inter + Instrument Serif for display, Russian uses Inter with system fallbacks.
- `data-theme="dark"` and `.dark` are both supported; Tailwind's custom `dark` variant targets both.

## 5. Backend communication

### BFF / same-origin proxy

`app/api/**/route.ts` proxies stateful operations:

- `lib/backend-client.ts`: `backendFetch` and `buildProxyHeaders`, including CSRF acquisition via `/api/auth/csrf/`, cookie forwarding, `X-CSRFToken`, `Referer` and multi-cookie forwarding.
- `utils/forwardSetCookie.ts` forwards each `Set-Cookie` header separately.
- `lib/api-client.ts` is the client JSON wrapper; it ensures CSRF for mutating requests, normalizes errors and keeps backend `detail` messages.
- `lib/api-fallback.ts` localizes frontend-owned fallback messages for BFF routes using the `jolfa-locale` cookie. Backend-authored messages are never rewritten.
- Auth: `/api/auth/login`, `/verify-otp` (backend `/api/auth/verify/`), `/logout`, `/me`, `/csrf`, `/bootstrap` (existing unused stub), `/addresses/get`, `/addresses/post`, `/addresses/[id]`, `/provinces`, `/provinces/[id]/cities`.
- Cart: `/api/cart`, `/api/cart/items`, `/api/cart/items/[sku]` (all forward documented `lang`).
- Wishlist: `/api/wishlist`, `/api/wishlist/items`, `/api/wishlist/items/[slug]` (all forward documented `lang`).
- Checkout/orders: `/api/checkout/gateways`, `/api/orders`, `/api/orders/[token]`, `/address`, `/cancel`, `/items`, `/items/[item_id]`, `/pay`.
- Public search bridge: `/api/search?q=&lang=` calls the documented backend products search by `title`/`slug`/`short_description`; it avoids direct browser-to-backend requests from the search dialog.
- Audio: `/api/audio?src=` streams only from the configured `NEXT_PUBLIC_BACKEND_BASE_URL` origin and supports Range requests.
- Revalidation: `/api/revalidate` (see SEO section).

### Server-side public fetching

`lib/store.ts` and `lib/blog-data.ts` fetch public data directly on the server with Next.js cache tags and `revalidate: 300`:

- Products list: `lang`, `category`, `featured`, `in_stock`, `ordering`, `page`, `page_size`, `search`. No collection parameter is ever sent.
- Product detail: `lang`, slug. Collection fields returned by the backend are tolerated only as ignored boundary data.
- Categories list/detail: `lang`, ordering/page/page_size/search; category detail uses backend `image`, `image_dark`, `meta_tag`, hierarchy and product lists; paginated category products use `/products/?category=slug`.
- Blog list/detail: `lang`, ordering, featured, period, page, page_size; post language is respected in metadata/indexability.
- Home gallery: `/api/gallery/customers/` with hourly revalidation and graceful failure.
- Server pages handle backend failures without breaking static generation: home/catalog/categories/blog show localized error/empty states; dynamic detail pages return localized not-found/error states.

## 6. State management

- React Query is owned by `lib/providers.tsx` (`retry: 1`, `staleTime: 30_000`, `refetchOnWindowFocus: false`).
- Query keys stay centralized in `lib/queryKeys.ts`: base keys (`cart`, `wishlist`, `orders`, `checkAuth`, `addresses`, ...) plus locale-aware keys `cartFor(locale)`, `wishlistFor(locale)` and `products.search(locale, query)`. Prefix invalidation/removal behavior is preserved.
- `lib/app-state.tsx` remains a toast-only context. Theme and locale have focused providers; no new global store was introduced.

## 7. Preserved commerce behavior

The following contracts and flows remain functionally unchanged; only UI, tokens, localization and type/field presentation were updated:

- Phone + OTP authentication, session cookies, profile update, logout and address CRUD. The OTP UI remains five digits and resend continues through the existing login request; this was deliberately preserved rather than changing auth behavior.
- Guest cart with backend-issued `cart_token`, add/update/remove mutations, quantity handling and backend-calculated totals. UI shows unit prices and backend total without recalculating a selling price.
- Wishlist remains member-gated (`useWishlist` enabled only with a confirmed `me`), matching `docs/backend.yaml`.
- Address selection/creation, order creation from cart, order list/detail, address updates, item quantity/removal APIs, cancellation, active gateway listing, payment initiation, full-page redirect to `redirect_url`, unprefixed backend callback, and authoritative order refetch on result pages.
- `useMembership` remains fail-closed.
- Order UI was aligned with the documented backend fields: `OrderItem` (`id`, `title`, `sku`, `options`, `quantity`, `unit_price`, `total_price`, `image`) and `OrderList` (`items_count`). Line totals use backend `total_price` and summaries use backend amounts.
- Duplicate legacy order result routes were removed; `/orders/[token]/result` is the single authoritative result page.

## 8. Pricing boundary

`lib/price.ts` centralizes amount handling:

- `parseBackendAmount` rejects missing/NaN/non-finite values.
- `formatBackendAmount` formats the exact numeric value for the active locale with no currency symbol/label, no exchange-rate calculation and no Toman/Rial conversion.
- Null prices show localized `priceUnavailable` copy and block adding that variant to the cart.
- Product structured data emits no `offers`, `price` or `priceCurrency` because the contract does not establish a currency.

## 9. Pages and content

- **Home**: hero using `public/jolfa-coffe/Images-coffee-beans/CB-1.jpg`, brand stats, featured/latest products, categories, brand story, journal, customer gallery, browsing CTA. No fabricated reviews or newsletter.
- **Products**: documented search/category/featured/stock/ordering/pagination, localized empty/error states.
- **Product detail**: localized backend content, gallery, variants, stock, neutral prices, audio, wishlist, cart, non-collection recommendations (same documented category, fallback latest products), recently viewed, safe structured data.
- **Categories**: localized list/detail, hierarchy, theme-aware `image_dark` selection, category products via catalog filter.
- **About Us**: exact approved Persian story (always rendered in Persian with RTL), approved stats `120+` / `97%` / `5+`, official Instagram link, available brand images. Non-Persian About pages are `noindex` and show a factual notice that an official translation is not yet published. No address/map/contact is fabricated.
- **Blog**: localized list/detail, safe HTML sanitization (`lib/sanitize-html.ts`) before `dangerouslySetInnerHTML`, backend media, related products, localized metadata and JSON-LD.
- **Contact**: minimal informational page with only the verified Instagram account; no fake form.
- **Terms**: conservative notice that approved legal text is not yet available; no fabricated legal claims.
- **Order guide**: factual steps matching the current backend/UI order flow and domestic-only notice.
- **Header/Footer**: Jolfa logo asset, adaptive navigation, search, theme and language controls, cart/account access, official Instagram; no legacy brand or third-party trust-seal links.

## 10. SEO and caching

- `lib/seo/site.ts`: canonical origin `https://jolfa-coffee.com` with existing env precedence (`NEXT_PUBLIC_SITE_URL` -> `NEXT_PUBLIC_REFERER` -> `NEXT_PUBLIC_FRONTEND_BASE_URL` -> production fallback), locale URL/alternate helpers and legacy canonical path normalization.
- `lib/seo/metadata.ts`: self-referencing canonical per locale, `hreflang` for supported equivalents, `x-default` (Persian when included; a single available locale otherwise), localized Open Graph locale, OG/Twitter images and article metadata. Backend `meta_tag.canonical_url` is normalized to the active locale path.
- `lib/seo/schema.ts`: Organization, WebSite, WebPage, BreadcrumbList, ItemList, Blog/BlogPosting, AboutPage, ProductGroup/Product without fabricated offers/ratings/reviews. No legacy brand address/contact/social data.
- `lib/seo/sitemap.ts` + `app/sitemap.ts`: localized public static pages, active products, categories and published posts; collections excluded; posts fetched with documented `lang` and deduped by `language:slug`; localized alternates; 300-second fallback. About only includes Persian because non-Persian About is non-indexable.
- `app/robots.ts`: disallows `/api/` and login/profile/cart/wishlist/orders paths in all locales, references the canonical sitemap.
- `app/og/route.tsx`: Jolfa-branded 1200x630 Open Graph image in approved colors.
- `app/api/revalidate/route.ts`: preserves Bearer/`x-revalidate-secret` validation, 401/503/400 behavior, payload enum (`product`, `collection`, `category`, `post`, `all`, optional `slug` and `action`), cache tags (`sitemap`, entity, entity:slug, collection compatibility) and revalidates localized paths plus legacy aliases.
- `SEO_REVALIDATE_SECRET` remains server-only. Non-production `X-Robots-Tag: noindex, nofollow` header behavior is preserved in `next.config.ts`.

## 11. Media and configuration

- `next.config.ts` derives `images.remotePatterns` from `NEXT_PUBLIC_BACKEND_BASE_URL`; legacy image hosts were removed.
- Audio proxy allows only the configured backend origin.
- Legacy redirects/rewrites moved from `next.config.ts` into `middleware.ts` so locale handling and redirects cannot conflict.
- Legal/contact/map/translations and backend localization gaps remain external dependencies (see implementation plan).

## 12. Known unresolved dependencies

1. Official currency identity/format and how nullable prices should behave in final business wording.
2. Approved English/Arabic/Russian translations for About Us and final approved domestic-only wording.
3. Official Jolfa contact details, physical address/map (if desired), legal texts, and order-guide/shipping policy text.
4. Backend `meta_tag`, `json_ld`, `breadcrumb_ld` and `/api/seo/site-schema/` content must be updated/confirmed for Jolfa Coffee and supported currency before production SEO acceptance; structured data currency cannot be emitted until then.
5. Backend localization gaps on non-`lang` endpoints and backend error localization policy.
6. Whether blog posts have one language per slug or translated equivalents; current behavior requests with `lang`, canonicalizes/indexes according to returned `post.language` when present, and allows shared product/category slugs across locales.
7. Existing tests predate the transformation and were not expanded or executed in this phase per project policy.
