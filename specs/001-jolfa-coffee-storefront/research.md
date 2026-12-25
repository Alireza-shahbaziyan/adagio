# Research: Jolfa Coffee Storefront Rebrand

**Feature**: `specs/001-jolfa-coffee-storefront/spec.md` | **Branch**: `jolfa-coffee` | **Date**: 2026-12-22

This document records Phase 0 research decisions, source-code audit findings, and architecture references used to produce `plan.md`, `data-model.md`, `contracts/`, `quickstart.md`, and `tasks.md`. No application code was modified during planning. The spec and constitution remain authoritative for requirements and governance; `docs/backend.yaml` and `docs/seo-revalidation.md` are authoritative for API and SEO/cache behavior.

## 1. Source-of-truth review and architecture baseline

### Reviewed sources
- `ARCHITECTURE.md` and `ARCHITECTURE.fa.md` (complete read; both describe broadly the same Adagio architecture and share the outdated items below).
- `specs/001-jolfa-coffee-storefront/spec.md` (complete; 19 FR, domain requirements, 13 acceptance criteria, UQ-001–UQ-017).
- `.specify/memory/constitution.md` v1.1.1.
- `docs/backend.yaml` (OpenAPI 3.0.3: endpoints, auth, schemas, `lang` parameters, errors).
- `docs/seo-revalidation.md` (revalidation + sitemap contract).
- Actual source: `package.json`, `next.config.ts`, `tsconfig.json`, `vitest.config.ts`, `app/**`, `components/**`, `lib/**`, `hooks/**`, `services/**`, `types/**`, `utils/**`, `ARCHITECTURE.md`, `README.md`, `.env.exampel`.

### Source-code architecture findings (mandatory nine areas)

1. **Next.js App Router / React / TypeScript / Tailwind CSS**
   - Next.js 15.5.20 App Router with React 19 and TypeScript strict mode; `@/*` path alias; `app/layout.tsx` is the root layout and currently hardcodes `lang="fa" dir="rtl"` plus Adagio metadata.
   - Pages are Server Components by default; interactive parts are `"use client"` components using React Query, react-hook-form + Zod, Base UI/shadcn, lucide-react, motion, swiper, wavesurfer.
   - Tailwind CSS v4 is configured CSS-first in `app/globals.css`; shadcn tokens are CSS custom properties consumed through `@theme inline`. `:root` and `.dark` currently contain identical dark-only values (`#090909`, `#181818`, `#F3F3F3`, etc.), and the file explicitly documents “no light mode — Dark Theme only.”
   - Local fonts in `app/fonts/fontsConfig.ts`: Instrument Serif, Anton, Inter, IRANSansXFaNum (variable named `yekanBakhFontForFarsiChar`), IranNastaliq, Gofteh. The font stack is Persian/Latin-oriented; Arabic/Russian rely on existing/supporting glyphs and system fallbacks; no new font assets/dependency should be added without approval.
   - Many page wrappers repeat `dir="rtl" lang="fa"` and hardcoded colors/strings; no locale routing/context or theme provider/switcher exists.

2. **BFF proxy pattern and same-origin Route Handlers**
   - `lib/backend-client.ts` provides `backendFetch` and `buildProxyHeaders` with CSRF cookie acquisition (`/api/auth/csrf/`), `Cookie` forwarding, `X-CSRFToken` on mutating methods, `Referer`, and multi-cookie response forwarding (`utils/forwardSetCookie.ts`).
   - `lib/api-client.ts` is the client-side JSON fetch wrapper that ensures CSRF and normalizes errors (`ApiError`, `fieldErrors`); it throws `ApiClientError` with backend message fallback (currently Persian).
   - `app/api/**/route.ts` contains same-origin proxies for auth (`login`, `verify-otp` → backend `/api/auth/verify/`, `logout`, `me`, `csrf`, `bootstrap`, addresses split into `addresses/get`, `addresses/post`, `addresses/[id]`, provinces/cities), cart, wishlist, orders, checkout gateways, audio, and revalidate.
   - Actual route files use mixed patterns: generic `backendFetch`, `buildProxyHeaders` + hand-written `fetch`, and route-specific validation/fallbacks. Several fallback errors are hardcoded Persian/English strings. Preserve the overall BFF pattern and cookie/CSRF semantics; only add documented `lang` forwarding for cart/wishlist endpoints where OpenAPI documents it.

3. **Direct Server Component fetching for public catalog data**
   - `lib/store.ts` performs direct backend fetches for products/categories/collections with `next: { revalidate: 300, tags }`; `app/store/page.tsx`, product detail, categories, and blog pages fetch directly on the server with `revalidate` values (homepage uses 60 min/15 min; product/blog 300s).
   - Actual deviation from `ARCHITECTURE.md`: `components/SearchDialog.tsx` is a client component that imports `getStoreProducts` from `lib/store.ts` and executes it through React Query in the browser. `lib/store.ts` has no `lang`/`in_stock` support and still exposes collections helpers.
   - Public SEO sitemap (`lib/seo/sitemap.ts`) fetches `/api/seo/sitemap/{products|collections|categories|posts}/` directly with 300s revalidation and tags; this is documented in `docs/seo-revalidation.md`.
   - Decision: keep direct server fetch + Next cache/tags for public catalog pages; add `lang` and documented filters; remove Collections; decide SearchDialog minimally (pass locale through existing helper/query key; if browser direct backend access fails in deployment, document and use a same-origin public route handler under `app/api`—do not create a new backend endpoint).

4. **TanStack React Query and centralized query keys**
   - `lib/providers.tsx` sets deliberate QueryClient defaults: `retry: 1`, `staleTime: 30_000`, `refetchOnWindowFocus: false`.
   - `lib/queryKeys.ts` centralizes keys (`cart`, `wishlist`, `orders`, `order(token)`, `gateways`, `addresses`, `provinces`, `cities`, `products.search`, `checkAuth`, `bootstrap`, `logout`).
   - Domain modules (`lib/cart.ts`, `wishlist.ts`, `checkout.ts`, `addresses.ts`, `locations.ts`, `store.ts`, `blog.ts`) export fetch functions + React Query hooks; `services/auth.service.ts` and `services/orders.service.ts` contain client API functions.
   - Decision: preserve QueryClient defaults/query key ownership and invalidation semantics. Add locale where localized client data is keyed (e.g., search/locale-specific queries); do not introduce a separate global store. Theme preference is a small focused provider/script; existing `AppStateProvider` remains toast-scoped.

5. **Domain-based types/lib/hooks/services/components organization**
   - Actual folders match the documented domain pattern but contain additional modules omitted from `ARCHITECTURE.md`: `lib/api-client.ts`, `lib/backend-client.ts`, `lib/blog.ts`, `lib/hooks.ts`, `lib/seo/{site,metadata,schema,sitemap,dates}.ts`, `components/Orders/`, `components/blog/`, `components/seo/`, `components/Addresses/`.
   - `types/*.d.ts` files exist per domain. Some drift from the OpenAPI contract: `types/products.d.ts` declares `ProductVariant.price: number` (backend allows null) and `media_kind` includes `"thumbnail" | "cover"` (OpenAPI media enum is `gallery|size_chart|fabric_guide|design`); `types/cart.d.ts` lacks documented CartItem fields (`image`, `compare_price`, `available_stock`); `types/checkout.d.ts` lacks documented OrderItem `id`/`options` and omits some response fields. Follow existing Data Boundary convention (e.g., `lib/addresses.ts` `normalizeAddress`/`toId`) and normalize/type accurately at module boundary without altering values.
   - `components/CheckoutModal.tsx` referenced in `ARCHITECTURE.md` does **not** exist; current order creation/checkout UI is `components/Orders/CreateOrderModal.tsx` called from `CartView.tsx`.
   - `components/Collection/*` and collection routes exist today but are explicitly excluded by the Jolfa spec and must be removed from customer-facing code.

6. **Authentication, guest/member access, cookie forwarding**
   - Phone + OTP flow: `app/login`, `app/login/[phonenumber]`, `components/Auth/LoginForm.tsx`/`OtpForm.tsx`; backend calls via `app/api/auth/login` and `app/api/auth/verify-otp` (backend `/api/auth/verify/`); logout/me/profile update via same-origin proxies; `lib/api-client.ts` + `utils/forwardSetCookie.ts` forward CSRF/session cookies.
   - `hooks/useMe.ts`/`hooks/useMembership.ts` (`useMembership` returns `isMember: Boolean(user)`, fail-closed on loading/error). `hooks/useBootstrap.ts` exists but is confirmed unused (matches known gap in docs).
   - **Docs inaccuracies**: `ARCHITECTURE.md` says cart and wishlist work for guests and checkout info step is guest-accessible; actual `lib/wishlist.ts` enables wishlist only when `me` exists (`enabled: !!me`), and `CartView.tsx` redirects non-members to `/login?next=/store/cart` before address/order creation. `README.md` says wishlist is account-only; `docs/backend.yaml` requires `cookieAuth` for wishlist, addresses, orders, checkout gateways. Actual behavior is aligned with backend contract for wishlist/purchasing (member-gated), while guest cart via `cart_token` works. Preserve actual behavior; UQ-010 still needs confirmation before changing anything.
   - `lib/auth.ts` stores phone under localStorage key `adagio_phone_number`; if renamed, preserve backward-compatible reading/migration (legacy local storage key is not customer-facing branding but should not break login flow).

7. **Cart, checkout, orders, payments, invoices, callbacks**
   - `CartView.tsx` → `lib/cart.ts` hooks → `/api/cart/*` proxies → backend; `useCart`, `useAddresses`, `CreateOrderModal` → `hooks/useOrders.ts` → `services/orders.service.ts` → `/api/orders`.
   - Order detail/list, cancellation, order items, address update, gateway list, payment initiation use existing hooks/service; `PaymentAction` selects gateway and performs full browser redirect to backend `redirect_url`; backend payment callback redirects to unprefixed `/orders/{token}/result?status=...` or `/orders/result?status=error`; result pages refetch authoritative `GET /api/orders/{token}` and never trust query status. Order statuses: `pending_payment`, `paid`, `cancelled`, `expired`; shipping statuses documented separately.
   - Existing UI has route duplication/wrappers (`app/orders/[token]/page.tsx`/`result/page.tsx` and `app/store/orders/...`) plus next.config rewrites; docs says `/orders/result/[token]` but actual route is `/orders/[token]/result` and `/store/orders/[token]/result`.
   - Existing price presentation is inconsistent/legacy: `lib/utils.ts` `formatPrice()` hardcodes `fa-IR` and `تومان`; `OrderDetail` uses `formatPrice` and computes item line amount as `item.price * item.quantity`; orders list displays raw `${order.total_amount}`. Do not assume/adopt legacy currency formatting; keep backend values/calculations unchanged; currency display waits on UQ-003 (and null price behavior on UQ-004).
   - Preserve all transactional flows and payloads (`POST /api/orders/`, `PATCH/DELETE` items, `POST .../cancel`, `POST .../address`, `POST .../pay`, `GET /api/checkout/gateways/`), cookie/CSRF forwarding, full-page gateway redirect, and authoritative refetch. No international checkout/payment/tax/shipping or new statuses.

8. **Data normalization at domain boundaries**
   - `lib/addresses.ts` normalizes province/city objects vs ids; `lib/api-client.ts` normalizes backend detail/field errors; `lib/blog.ts` normalizes author/category; `lib/seo/dates.ts` normalizes Jalali/ISO dates.
   - Keep boundary normalization; next normalized shapes include locale-specific API query parameters and nullable numeric fields (e.g., product variant price/compare_price, stock/int fields, optional media fields). Do not move normalization into every component.

9. **SEO, caching, environment variables**
   - `lib/seo/site.ts`: canonical origin resolution precedence `NEXT_PUBLIC_SITE_URL` → `NEXT_PUBLIC_REFERER` → `NEXT_PUBLIC_FRONTEND_BASE_URL` → hardcoded `https://adagiostyle.ir`; Adagio names/logo/social/legacy `/store` path rewrites. `lib/seo/metadata.ts` builds title/description/canonical/OG/twitter but no hreflang alternates/`og:locale` variation. `lib/seo/schema.ts` has hardcoded Adagio organization address/email/phone/social/blog strings, Toman→IRR conversion (`toIrr`), Organization/WebSite/Product/Article/About nodes. `lib/seo/sitemap.ts` includes Collections and legacy Persian static page names; `app/sitemap.ts` uses `revalidate = 300`; `app/robots.ts` disallows private paths without locale variants; `app/api/revalidate/route.ts` enforces `SEO_REVALIDATE_SECRET` (server-only), 401/503, payload enum + cache tags and legacy/canonical paths; existing route tests cover this.
   - `docs/seo-revalidation.md` still uses `adagiostyle.ir` examples; `ARCHITECTURE.md` env table omits `NEXT_PUBLIC_SITE_URL` and `SEO_REVALIDATE_SECRET`; `next.config.ts` has hardcoded legacy image hosts (`api.adagiostyle.ir`, IP) and next.config redirects/rewrites tied to `/store` legacy routes. Preserve env architecture (no env changes in this task); update code defaults/derived config and docs in implementation.

### Summary of `ARCHITECTURE.md` / `ARCHITECTURE.fa.md` vs current code

| Topic | Documented | Actual source | Action |
|---|---|---|---|
| Public route paths | `/store`, `/store/collection/[slug]`, `/product/[slug]`, `/orders/result/[token]`, physical `/cart`, `/wishlist` | Physical `app/store/page.tsx`, `app/store/products/[slug]`, `app/store/categories`, `app/store/collections`, `app/store/cart`, `app/store/wishlist`, `app/orders/[token]/result`, with next.config rewrites/redirects | Document accurately; migrate to spec canonical `/products` etc. under locale tree with legacy redirects |
| Wishlist/guest checkout | “cart and wishlist work for guests”; checkout info step guest-accessible | `useWishlist` enabled only with `me`; `CartView` sends guests to login before continue; backend requires auth for wishlist/addresses/orders/gateways; guest cart supported | Preserve actual member-gated behavior; confirm UQ-010; update docs later |
| Auth address routes | `/api/auth/addresses`, `[id]` | Split `addresses/get`, `addresses/post`, `addresses/[id]` | Preserve; document accurately |
| Checkout modal | `components/CheckoutModal.tsx` | `components/Orders/CreateOrderModal.tsx` (from `CartView`) | Preserve/update docs |
| Fonts | Yekan Bakh, Nastaliq, Instrument Serif, Anton | IRANSansXFaNum, Inter, Gofteh, IranNastaliq, Instrument Serif, Anton | Use existing fonts; update docs |
| Missing modules in doc | Only core domain list | Includes `lib/api-client.ts`, `backend-client.ts`, `blog.ts`, `hooks.ts`, `lib/seo/*`, `components/Orders`, `blog`, `seo`, `Addresses`, route tests | Preserve/extend actual organization |
| Env vars | 3 public vars | Also `NEXT_PUBLIC_SITE_URL` (optional canonical override) and server-only `SEO_REVALIDATE_SECRET` | Document accurately; no env changes now |
| SEO/sitemap/revalidate | Not described in architecture | Full SEO modules + sitemap + robots + revalidate route/tests; sitemap includes Collections currently | Preserve contract, localize, remove Collections, update docs |

## 2. Decision records

### D1 — Locale routing strategy (no new dependency)
- **Decision**: Add `app/[locale]` route segment tree for all customer-facing pages, with `middleware.ts` performing locale detection/rewriting: unprefixed paths internally rewrite to `/fa/...`; explicit `/fa/...` redirect to unprefixed canonical paths; `/en`, `/ar`, `/ru` prefixes route to their locale; unsupported locale-like prefixes follow the agreed not-found/redirect policy (isolated in middleware; UQ-011 requires confirmation). Keep `app/api/**` unprefixed and payment callback compatibility paths reachable.
- **Rationale**: App Router dynamic segment + middleware is the framework-native pattern, supports static params/caching per locale, preserves existing component tree, and avoids adding an i18n library. URL-driven locale matches spec A-002 (no Accept-Language redirect).
- **Alternatives considered**: (a) `next-intl`/i18next — rejected unnecessary dependency/architecture replacement; (b) copy every route into locale-specific folders — rejected duplication; (c) header-based locale on existing routes — rejected because reading request headers in Server Components can force dynamic rendering and lose cache/ISR behavior; (d) domain/subdomain locales — rejected not in approved spec/routes.
- **Validation risk**: Confirm Next 15.5 middleware rewrite + `generateStaticParams`/ISR behavior with `next build`; keep middleware matcher excluding `/api`, static assets, `sitemap.xml`, `robots.txt`, `og`, and public files.

### D2 — Translation catalog and ownership
- **Decision**: Implement typed in-repo locale config (`fa`, `en`, `ar`, `ru` with `code`, native label, `dir`, `urlPrefix`, `backendLang`, `ogLocale`, html lang) and message dictionaries (`lib/i18n/messages/{fa,en,ar,ru}.ts` + type/key helpers). Server pages obtain locale/dictionary from params/layout; client components use locale context/provider; links/routes use locale-aware helper. All frontend-owned copy uses dictionary keys; backend dynamic fields are rendered as returned. `lang` query param sent only to endpoints documenting it.
- **Rationale**: Keeps frontend-owned text complete and testable across four locales without adding a dependency; enforces backend/frontend translation ownership. Static dictionaries can be checked for key parity in Vitest.
- **Alternatives considered**: server-side machine translation (rejected by spec), next-intl (unnecessary dependency), per-component inline conditionals (unmaintainable/untestable).
- **Open inputs**: Official `en`/`ar`/`ru` marketing/About translations are not supplied (UQ-007); do not invent them. Add dictionary entries only for frontend-owned static interface text; leave approved marketing content pending. If approved translations absent for non-Persian About, apply approved fallback policy (UQ-007) once decided; do not publish machine translations.

### D3 — Theme token implementation (approved mapping fixed)
- **Decision**: Encode the approved eight-color palette and the **exact recorded Light/Dark semantic color-token mapping** from `spec.md` §“Proposed Light/Dark Semantic Color-Token Mapping (Pending UQ-017 Approval)” as CSS custom properties for `:root`/light and `.dark` (or `data-theme`) in `app/globals.css`, including required state tokens, dual focus ring, feedback states, and explicitly labeled proposed derived alpha tokens (`border-subtle`, disabled tokens, `scrim`) exactly as recorded (no palette redesign, no inversion). Add `lib/theme.tsx` provider/helper with localStorage persistence key, system-preference default (A-004), pre-hydration inline script to prevent flash; expose accessible visible toggle in desktop and mobile main navigation. Remove legacy dark-only hardcoded styling as components are migrated.
- **Rationale**: Uses existing Tailwind v4 CSS variable/shadcn theming architecture, keeps contrast/accessibility values exactly as approved, supports persistence/SSR without new dependencies.
- **Alternatives considered**: `next-themes` dependency (rejected unnecessary), CSS-only invert filter (rejected violates mapping/WCAG), single token set (rejected requires separate themes).
- **Note**: UQ-017 status text in spec still reflects prior “pending approval”; current planning directive calls the recorded mapping user-approved. Treat recorded mapping as fixed; do not change values. Reconcile spec/constitution status wording in documentation cleanup only if product owner confirms.

### D4 — Catalog/API localization and cache/revalidation
- **Decision**: Extend `lib/store.ts` functions with `locale`/`lang` argument and include `lang` query only on endpoints documenting it (products, categories, product detail, blog posts, reviews if used); add documented `in_stock` query support if exposed in filters; remove collection parameters/functions/usage; include locale in fetch URL/cache keys; keep tags (`products`, `product:<slug>`, `categories`, `category:<slug>`, `posts`, `post:<slug>`, `sitemap`) and 300s revalidation. Update `app/api/revalidate/route.ts` to revalidate all locale variants of affected paths (while preserving payload schema/tags/401/503/legacy paths and accepting `collection` events for compatibility without Collections UI). Cart/wishlist BFF GET/mutation proxies forward documented `lang` query to backend without altering cookie/CSRF/response behavior; client libs pass active locale.
- **Rationale**: Preserves existing caching/BFF contract while preventing Persian cached content leaking to other locales; revalidation contract from `docs/seo-revalidation.md` remains intact.
- **Alternatives considered**: separate backend locale headers (not documented), Accept-Language (not documented), building locale-specific proxy layer (unnecessary), removing cache (performance regression).

### D5 — Route migration, legacy URLs, and Collections removal
- **Decision**: Move customer-facing pages under `app/[locale]/` using canonical clean paths required by spec (`/products`, `/products/[slug]`, `/categories`, `/categories/[slug]`, `/blog`, `/blog/[slug]`, `/cart`, `/wishlist`, `/orders`, `/orders/[token]`, `/orders/result`, `/orders/[token]/result`, `/login`, `/login/[phonenumber]`, `/profile`, `/about`, `/contact-me`, `/terms`, `/store/order-guide` preserved where existing). Update `next.config.ts` redirects/rewrites for legacy `/store/...` and old paths to locale-aware canonical paths (do not leave Collections redirects/routes). Remove `app/store/collections/**`, `components/Collection/**` usage, collection links/nav/footer/homepage section/collection filter/collection-based recommendations/collection sitemap entries; ignore collection fields in product payloads. Keep `collection` revalidation payload compatibility.
- **Rationale**: Meets spec URL requirements (`/products`, locale prefixes) while preserving existing inbound links via redirects and avoiding duplicate route trees; Collections exclusion is explicit scope.
- **Alternatives considered**: keep `/store` physical paths with rewrites only (rejected because `/products` unprefixed listing and all localized routes need canonical handling; clean route tree simpler for middleware), delete legacy redirects (rejected breaks bookmarks/SEO).

### D6 — Existing commerce/auth preservation and currency handling
- **Decision**: Do not change calculation, gateway, order, invoice, auth, cart business logic. Keep current backend-driven fetch/mutation flows and same-origin proxy/CSRF/cookie forwarding. Replace only frontend-owned strings/styling/locale params and route URLs; preserve member gating behavior as implemented (cart continue/login, wishlist auth) until UQ-010 clarification. Introduce a price display boundary only around presentation of backend-returned amounts; do not set currency label/scale/format or null-price purchase behavior until UQ-003/UQ-004 are approved. Do not introduce international checkout/shipping/payment/tax or B2B features.
- **Rationale**: Constitution II business-logic non-negotiability; avoids inventing currency semantics; preserves all transactional behavior/regression safety.
- **Alternatives considered**: reuse legacy `formatPrice` Toman/Persian digits for all locales (rejected PR-005/PR-004), implement multi-currency conversion (explicitly forbidden), rewrite cart/order state (forbidden).

### D7 — About Us and static page content
- **Decision**: Build localized About page using exact approved Persian source quote, three statistics with localized labels, official Instagram link `https://www.instagram.com/jolfa_coffee`, safe external link attributes, Jolfa SEO/structured data; remove all Adagio copy/assets/links. Interactive map slot implemented only once address/coordinates + provider/fallback approved (UQ-006); no fake pin/location. Non-Persian About content uses approved translations only; fallback policy gated by UQ-007. Contact/terms/order-guide pages get Jolfa framing and localized static labels; legacy Adagio contact/legal/shipping claims replaced only by approved Jolfa content (UQ-014/UQ-015); newsletter local toast must not claim real subscription; footer badges kept only per existing usage/approval (UQ-005/UQ-009).
- **Rationale**: Spec AU-001–AU-007/EX-010/SX-005; no fabricated content/brand claims.

### D8 — SEO, metadata, sitemap, structured data, revalidation
- **Decision**: Update `lib/seo/site.ts` with Jolfa brand constants (`جلفا کافی`, `Jolfa Coffee`, `https://jolfa-coffee.com` production fallback, official Instagram), keep env precedence; add locale-aware path/canonical alternates/hreflang helpers (`fa`, `en`, `ar`, `ru`, `x-default` policy A-003 pending UQ-012) and `ogLocale`/html lang helpers. Update `metadata.ts` to emit localized canonical, language alternates, OG locale, noindex behavior. Update `schema.ts` to Jolfa Organization/WebSite/About/Breadcrumb/Product/Article nodes; remove legacy Adagio address/email/phone/social/blog strings; render backend `meta_tag`/`json_ld`/`breadcrumb_ld` where present without fabricating missing fields; price/currency structured data gated UQ-003 and backend SEO content D-005. Update `sitemap.ts`/`app/sitemap.ts` for localized public URLs, locale alternates, exclude Collections/private/inactive, posts `lang`; update `robots.ts` private paths incl. locale variants; preserve `/api/revalidate` contract/300s fallback/non-prod headers; update `app/og/route.tsx` Jolfa branding/palette. Update `next.config.ts` image host allowlist to derive configured backend host and remove legacy Adagio hardcoding where safe (no env changes).
- **Rationale**: Spec SEO-001–009/NFR-006 and constitution VII; preserve existing SEO architecture instead of replacing it.

### D9 — Testing and validation approach
- **Decision**: Use existing Vitest/jsdom/Testing Library stack; add focused unit/route/component tests for i18n, tokens, proxy locale forwarding, SEO/sitemap/revalidate behavior, preserved commerce flows and localized UI; run lint/tsc/build/manual matrix. No new dependencies/installs.
- **Rationale**: Fits existing test setup and constraints; protects non-regression and acceptance criteria.

### D10 — Documentation and legacy cleanup
- **Decision**: In final polish, update `ARCHITECTURE.md`, `ARCHITECTURE.fa.md`, and `README.md` to reflect actual current architecture (including locale/theme/SEO changes), remove/replace legacy Adagio references/assets/SEO docs examples where appropriate, and confirm no Collections/Adagio/international-delivery leakage with repository-wide search. Do not modify docs/backend.yaml or env files.
- **Rationale**: `CLAUDE.md` requires architecture/README updates after tasks; constitution V requires no Adagio leakage; user asked to compare architecture docs vs actual code.

## 3. Open questions disposition summary

- Resolved: UQ-001/UQ-002 (B2B/wholesale and international checkout out of scope), UQ-016 (#000000 approved).
- Treated as user-approved by current planning directive: UQ-017 recorded Light/Dark token mapping is fixed/normative; preserve values exactly (documentation reconciliation noted).
- Blocking/partially blocking: UQ-003, UQ-004, UQ-005, UQ-006, UQ-007, UQ-008, UQ-009, UQ-011, UQ-012, UQ-013, UQ-014, UQ-015.
- Non-blocking constraint: UQ-010 (preserve actual member-gated wishlist/checkout behavior; confirm before change).
- Implementation plan does not fabricate answers; blocked tasks include explicit dependency notes.
