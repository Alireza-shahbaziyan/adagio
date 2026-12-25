# Implementation Plan: Jolfa Coffee Multilingual International Storefront

**Branch**: `jolfa-coffee` | **Date**: 2026-12-22 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-jolfa-coffee-storefront/spec.md`; architecture reference `ARCHITECTURE.md` / `ARCHITECTURE.fa.md`; backend contract `docs/backend.yaml`; SEO/revalidation contract `docs/seo-revalidation.md`; constitution `.specify/memory/constitution.md` (v1.1.1).

## Summary

Transform the existing Adagio Next.js storefront into the Jolfa Coffee brand while preserving the existing frontend/BFF architecture, backend contract, and commercial behavior. The implementation adds four-locale routing (`fa` unprefixed default, `en`/`ar`/`ru` prefixed), frontend-owned static translation, RTL/LTR document/layout behavior, the approved eight-color palette and the user-approved Light/Dark semantic color-token mapping, theme persistence and a visible navigation theme toggle, responsive/accessible styling, a Jolfa-branded catalog/product/About/SEO experience, and removal of Collections from customer-facing scope. Backend dynamic content, prices, stock, cart, checkout, payment, orders, invoices, and authentication remain backend-driven and behaviorally unchanged. Open product decisions (currency, null price, About location/map/translations, missing feature support, etc.) remain explicit blockers/constraints rather than assumed answers.

## Technical Context

**Language/Version**: TypeScript 5 (strict mode already enabled in `tsconfig.json`), Next.js 15.5.20 (App Router), React 19, Node.js 22, Tailwind CSS v4 (CSS-first tokens in `app/globals.css`), shadcn/ui on `@base-ui/react`.

**Primary Dependencies**: Existing stack only — `next`, `react`, `react-dom`, `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `zod`, `lucide-react`, `motion`, `swiper`, `wavesurfer.js`, `class-variance-authority`, `clsx`, `tailwind-merge`, `cmdk`, `shadcn`, `tw-animate-css`. **No new dependencies are planned or required** for i18n/theme/SEO/revalidation; no dependency installation is authorized in this planning phase.

**Storage**: No database in this repository. Backend is the external source of truth. Browser storage is limited to non-sensitive UI preferences (existing phone-number storage key and new theme preference); backend-issued session/cart cookies continue through the same-origin BFF proxy.

**Testing**: Existing Vitest 3.2.7 + jsdom + Testing Library setup (`vitest.config.ts`, `vitest.setup.ts`), ESLint 9, `npm run test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`; manual browser QA matrix for locales/themes/directions/viewports and accessibility audit. No new test dependencies planned.

**Target Platform**: Responsive web application for mobile (320–430 px), tablet (768–1024 px), desktop (1280–1440 px), and large desktop (≥1920 px), with RTL/LTR and light/dark themes.

**Project Type**: Single existing Next.js frontend/BFF web application (`app/`, `components/`, `lib/`, `hooks/`, `services/`, `types/`, `utils/`).

**Performance Goals**: Preserve existing static/ISR fetch caching (`revalidate: 300` or existing route-specific values), cache tags, 300-second sitemap fallback, on-demand revalidation contract, and avoid unnecessary client components/bundle growth. No new global client providers beyond theme/i18n locale context needed for existing client interactions.

**Constraints**:
- `docs/backend.yaml` is authoritative; no undocumented endpoints/fields/params, no backend modifications.
- `docs/seo-revalidation.md` contract must be preserved (`POST /api/revalidate`, `SEO_REVALIDATE_SECRET` server-only, 401/503, payload types/cache tags, 300s fallback).
- Collections are excluded from frontend scope (no pages/nav/filters/recommendations/sitemap/UI).
- International checkout/shipping/payment/tax and B2B/wholesale/MOQ/quotes are out of scope; no delivery implication.
- Approved eight-color palette and recorded Light/Dark semantic mapping are normative and MUST NOT be redesigned.

**Open product decisions**: UQ-003 through UQ-015 (see **Open Decisions & Implementation Blockers** below). Technical Context has no unresolved stack selections; the existing stack is fixed by the constitution.

**Scale/Scope**: One existing storefront application; 4 locales × 2 themes × 2 directions × 4 viewport classes; approximately 25 existing `app/` route surfaces, ~30 feature components, ~15 lib/services modules, ~19 existing tests; all retained non-collection flows require localization, theme/responsive treatment, and regression coverage.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitution gate | Status | Evidence / plan response |
|---|---|---|
| I. Backend Contract Authority (NON-NEGOTIABLE) | PASS | All planned backend interaction uses documented endpoints/schemas in `docs/backend.yaml`; `lang` forwarded only where documented; no backend/proxy contract invention; revalidation contract preserved. |
| II. Business Logic Preservation (NON-NEGOTIABLE) | PASS | Pricing/cart/payment/checkout/orders/invoices/auth behavior preserved; presentation/localization/theme changes only; currency/null-price behavior gated by UQ-003/UQ-004 instead of invented. |
| III. Contract-Driven Multilingual Experience | PASS | `fa` default unprefixed/RTL; `en`/`ar`/`ru` prefixed; `lang` query param where documented; static translations frontend-owned; dynamic content verbatim; no invented marketing translations. |
| IV. Architecture Continuity and Engineering Discipline | PASS | Existing App Router, BFF proxy, direct server catalog fetch, React Query/query keys, domain folders, boundary normalization, and security patterns retained. Locale route tree and theme provider extend the existing architecture; no new dependencies. |
| V. Jolfa Coffee Brand and Scope Integrity | PASS | Jolfa branding/approved palette applied; legacy Adagio references removed; Collections completely excluded; no invented brand assets/contact/legal/claims; no international commerce promise. |
| VI. Responsive, Accessible, Theme-Complete UI | PASS WITH APPROVED MAPPING | Uses recorded complete eight-color palette and user-approved Light/Dark semantic token mapping exactly; WCAG 2.1 AA contrast, RTL/LTR-safe theme switching, visible toggle, responsive coverage planned. Mapping must not be redesigned. |
| VII. SEO, Performance, and Cache Contract | PASS | Localized metadata/canonicals/hreflang/sitemap/structured data; Jolfa domain/brand defaults; no fabricated SEO content; `docs/seo-revalidation.md` behavior preserved and extended to locales. |

**Pre-research gate**: PASS. No unjustified constitution violations. Open UQ decisions are product/backend dependencies that gate specific tasks, not constitution exceptions. No Complexity Tracking deviations required.

**Post-design re-check**: PASS. Phase 0 research and Phase 1 design keep existing architectural patterns, add no dependencies, keep commercial logic intact, preserve backend contract/SEO/revalidation, and isolate open decisions as blockers/assumptions. No complexity violations introduced.

## Project Structure

### Documentation (this feature)

```text
specs/001-jolfa-coffee-storefront/
├── plan.md              # This file
├── spec.md              # Approved feature specification (existing, updated)
├── research.md          # Phase 0 architecture/technical research
├── data-model.md        # Phase 1 entities, constraints, and contract mappings
├── quickstart.md        # Validation/run guide
├── contracts/           # Phase 1 interface contracts
│   ├── backend-integration.md
│   ├── routes-and-seo.md
│   └── design-system.md
├── checklists/
│   └── requirements.md  # Existing spec quality checklist
└── tasks.md             # Phase 2 task breakdown
```

### Source Code (repository root)

Existing structure is preserved; the planned additions/moves are:

```text
app/
├── globals.css                       # Tailwind v4 + semantic Light/Dark token variables
├── layout.tsx                        # Root document shell (locale-aware via [locale] layout strategy)
├── [locale]/                         # Localized public route tree (locale segment)
│   ├── layout.tsx                    # html lang/dir, provider, dictionary, theme bootstrap
│   ├── page.tsx                      # Home
│   ├── products/                     # /products and /products/[slug]
│   ├── categories/                   # /categories and /categories/[slug]
│   ├── blog/                         # /blog and /blog/[slug]
│   ├── cart/, wishlist/              # Existing cart/wishlist flows
│   ├── orders/                       # Orders, order detail, payment result compatibility
│   ├── login/, profile/              # Existing auth/profile flows
│   ├── about/, contact-me/, terms/   # Static pages
│   └── store/order-guide/            # Preserved existing order guide path (if retained)
├── api/                              # Unprefixed same-origin BFF proxies (unchanged architecture)
├── sitemap.ts, robots.ts, og/        # Localized SEO routes
└── error.tsx, loading.tsx, not-found.tsx  # Localized boundaries where applicable

components/
├── Navbar/, MobileNavBottom/, Footer/ # Localized shell + theme/language controls
├── StoreView.tsx, StoreFilters.tsx, StoreProductGrid.tsx, StorePagination.tsx, ProductCard/
├── ProductPage/                       # Product detail, variants, gallery, audio, breadcrumbs
├── Category/                          # Category showcase (extracted from generic Collection naming)
├── Orders/, Addresses/, Auth/, Profile/, Wishlist/, CartView.tsx
├── blog/, search/SearchDialog.tsx, ui/
└── ThemeToggle.tsx, LanguageSwitcher.tsx

lib/
├── i18n/                              # Locale config, dictionaries, server/client helpers
├── theme.tsx                          # Theme provider/preference helper
├── brand.ts                           # Approved brand constants and palette references
├── store.ts                           # Localized server catalog fetching/cache helpers
├── seo/                               # site/metadata/schema/sitemap updated for locales
├── queryKeys.ts, api-client.ts, backend-client.ts, providers.tsx, app-state.tsx
└── cart.ts, wishlist.ts, checkout.ts, addresses.ts, locations.ts, blog.ts, auth.ts, user.ts

types/, hooks/, services/, utils/       # Domain types/hooks/services/normalization preserved
middleware.ts                           # Locale prefix/rewrite/redirect policy (Next.js middleware)
```

**Structure Decision**: Extend the existing single Next.js app. Keep same-origin BFF route handlers under `app/api/` unprefixed and cookie/CSRF forwarding intact. Introduce a locale segment tree (`app/[locale]`) plus middleware for the unprefixed Persian default and prefixed `en`/`ar`/`ru`, because App Router locale segments are the standard pattern that preserves static/prerender/cache behavior; existing domain/SEO/component organization is reused rather than replaced. No separate backend/app or i18n framework dependency is added.

## Architecture Assessment

The plan was derived from complete reading of `ARCHITECTURE.md`, `ARCHITECTURE.fa.md`, `spec.md`, the constitution, `docs/backend.yaml`, `docs/seo-revalidation.md`, and source-code inspection.

### 1. Next.js App Router, React, TypeScript, Tailwind CSS
- **Actual**: Next.js 15.5.20 App Router with React 19, strict TypeScript (`tsconfig.json` `strict: true` — note `allowJs: true` remains existing), Tailwind CSS v4 CSS-first `@theme inline` + shadcn CSS variables in `app/globals.css`. Pages are Server Components with client feature components; dynamic `params`/`searchParams` are Promises (Next 15 convention). Local fonts in `app/fonts/fontsConfig.ts` include Instrument Serif, Anton, Inter, IRANSansXFaNum (misnamed `yekanBakhFontForFarsiChar`), Nastaliq, Gofteh.
- **Gap**: Root `app/layout.tsx` hardcodes `lang="fa" dir="rtl"`, legacy Adagio metadata, and many page wrappers hardcode `dir="rtl" lang="fa"`. `app/globals.css` explicitly documents “no light mode — Dark Theme only,” has hardcoded `#090909/#181818/#F3F3F3` palette, and `:root, .dark` identical values. No locale routing/context exists. Multiple components hardcode Persian strings and `text-white`/dark-only colors.
- **Required change**: Locale-aware layout/router and CSS semantic tokens for Light/Dark, CSS-variable migration, no hardcoded dark-only assumptions. Keep App Router, Tailwind v4, shadcn/Base UI, and existing component structure.

### 2. BFF proxy pattern and same-origin Route Handlers
- **Actual**: Stateful/auth traffic flows through `app/api/**/route.ts` to `NEXT_PUBLIC_BACKEND_BASE_URL` via two established mechanisms:
  - `lib/backend-client.ts` (`backendFetch`, `buildProxyHeaders`) with CSRF initialization via `/api/auth/csrf/`, `cookie` forwarding, `X-CSRFToken`, `Referer`, `forwardSetCookie`.
  - Hand-rolled thin proxy routes for auth/addresses/cart/wishlist/orders/checkout/audio, similarly forwarding cookies and `Set-Cookie`.
  - `lib/api-client.ts` is the client-side JSON wrapper that initializes CSRF and adds `X-CSRFToken` for mutating methods.
- **Actual discrepancy vs docs**: Architecture lists `/api/auth/addresses` as one route, but actual files are `app/api/auth/addresses/get/route.ts`, `.../post/route.ts`, and `[id]/route.ts` (client calls `/api/auth/addresses/get` and `/post`). `backendFetch` and custom handlers coexist; handlers have hardcoded Persian fallback `detail` strings.
- **Required change**: Preserve proxy pattern and cookie/CSRF behavior. Forward `lang` query parameters through cart/wishlist proxies only where documented; localize frontend-owned fallback errors/static messages through locale-aware client handling without changing backend payload semantics. Do not convert existing proxy architecture to another pattern.

### 3. Direct Server Component fetching for public catalog data
- **Actual**: `lib/store.ts` fetches `/api/products/`, `/api/categories/`, `/api/collections/`, product detail directly from backend with `next: { revalidate: 300, tags }`; homepage/blog/categories/product server pages fetch directly with `revalidate` configs. Product detail recommendations currently use a collection-based `/api/products/?collections=...` query.
- **Actual discrepancy vs docs**: `components/SearchDialog.tsx` (`"use client"`) imports `getStoreProducts` from `lib/store.ts` and calls it via React Query directly in the browser; public catalog fetching is therefore not exclusively inside Server Components. `lib/store.ts` also currently lacks `lang` and `in_stock` support and still exposes collections functions/filters. SEO sitemap uses direct server fetch with tags and 300s fallback (`lib/seo/sitemap.ts`).
- **Required change**: Keep server-side cache/tag fetching for catalog pages; thread `lang` and documented filters; remove collection usage; make product recommendations non-collection based using documented product-list parameters; choose how to handle SearchDialog without breaking existing behavior (minimal locale-aware approach or same-origin BFF route only if direct browser call proves incompatible during implementation, documented as a technical decision).

### 4. TanStack React Query and centralized query keys
- **Actual**: `lib/providers.tsx` configures QueryClient (`retry: 1`, `staleTime: 30_000`, `refetchOnWindowFocus: false`); `lib/queryKeys.ts` centralizes keys (`cart`, `wishlist`, `orders`, `order`, `gateways`, `addresses`, `products.search`, etc.). `lib/*` modules export fetch functions + paired query/mutation hooks; `lib/checkout.ts` delegates to `services/orders.service.ts`.
- **Required change**: Preserve QueryClient behavior and query key ownership. Add locale to keys for localized client-side data (search results, cart/wishlist product titles where localized, future translations) without changing mutation/invalidation semantics for auth/cart/wishlist/orders/checkout. Do not introduce a new global store; extend existing `AppStateProvider` only if theme needs context, or add focused theme provider.

### 5. Domain-based `types`, `lib`, `hooks`, `services`, `components` organization
- **Actual**: `types/*.d.ts` domain shapes, `lib/*` data/state modules, `hooks/*` cross-cutting hooks, `services/{auth,orders}.service.ts`, `components/<Domain>/*` + `components/ui/*`. Additional modules not in architecture doc: `lib/api-client.ts`, `lib/backend-client.ts`, `lib/blog.ts`, `lib/hooks.ts`, `lib/seo/{site,metadata,schema,sitemap,dates}.ts`, `components/Orders`, `components/blog`, `components/seo`, `components/Addresses`.
- **Actual discrepancies vs docs**: Architecture omits `components/CheckoutModal.tsx` exists? It does **not** exist; actual order creation modal is `components/Orders/CreateOrderModal.tsx`. Architecture routing map says `/product/[slug]` and `/orders/result/[token]`, but actual physical routes are `app/store/products/[slug]` (rewritten from `/products/:slug`) and `app/orders/[token]/result` + `app/store/orders/[token]/result` (with wrappers/rewrites). `app/store/cart`/`app/store/wishlist` are physical with `/cart`/`/wishlist` rewrites; top-level `app/cart`/`app/wishlist` dirs do not exist. `app/store/collections` exists and is out of scope for Jolfa.
- **Type drift**: `types/products.d.ts` `ProductVariant.price` is `number` although backend allows `null`; `ProductImage.media_kind` includes legacy `"thumbnail" | "cover"` vs OpenAPI enum `gallery|size_chart|fabric_guide|design`; `types/cart.d.ts`/`types/checkout.d.ts` omit documented fields (e.g., cart item `image`, `compare_price`, `available_stock`; order item `id`, `options`). Keep domain files; align/adjust types at module boundary per existing normalization convention (`lib/addresses.ts` `normalizeAddress`/`toId`) rather than scattering defensive checks.

### 6. Authentication, guest/member access, and cookie forwarding
- **Actual**: Phone + OTP login (`app/login`, `app/api/auth/login`, `verify-otp` proxies `/api/auth/verify/`), `GET/PATCH /api/auth/me`, logout, CSRF; `useMe`/`useMembership` (fail-closed: `Boolean(user)` only after confirmed fetch); profile/addresses/provinces/cities; session/cart cookies forwarded via route handlers; `utils/forwardSetCookie.ts` copies multiple Set-Cookie headers. `hooks/useBootstrap` exists but is not wired (confirmed; matches doc gap).
- **Discrepancies vs docs**: `ARCHITECTURE.md` says “cart and wishlist work for guests” and “checkout info step guest-accessible, only payment member-gated.” Actual `lib/wishlist.ts` enables wishlist only when `me` exists (`enabled: !!me`), and `CartView.tsx` `handleContinuePurchase` redirects guests to `/login?next=/store/cart` before address selection/order creation; addresses/order creation require membership. README says wishlist is account-only. `docs/backend.yaml` marks wishlist, addresses, orders, gateways as required `cookieAuth`; cart allows guest via `cart_token`. **Preserve actual code/backend behavior (member-gated purchasing/wishlist), do not implement guest wishlist/checkout newly; keep UQ-010 confirmation requirement.**
- **Required change**: Localize auth/profile/address UI strings, keep same-origin proxy/cookie/CSRF flows and membership gating semantics intact. Do not store session/payment credentials in browser storage; preserve `lib/auth.ts` phone-key migration or keep key compatibility (it currently uses `adagio_phone_number`; rename carefully or preserve backward-compatible read).

### 7. Cart, checkout, orders, payments, invoices, payment callbacks
- **Actual**: Cart via `/api/cart/*` with guest `cart_token` and React Query; `CartView` handles address selection/create-order modal; `hooks/useOrders`/`services/orders.service.ts`/`lib/checkout.ts` handle order list/detail/address/item/cancel/gateways/pay; `PaymentAction` selects gateway and redirects full browser (`window.location.href`) to `redirect_url`; backend callback redirects to unprefixed `/orders/{token}/result?status=...` or `/orders/result?status=error`; result pages refetch order (`GET /api/orders/{token}`) and never trust query status; existing statuses `pending_payment`, `paid`, `cancelled`, `expired`; duplicate page trees under `app/orders` and `app/store/orders` exist with next.config rewrites.
- **Discrepancy vs docs**: Architecture routing map references `/orders/result/[token]` but actual result route is `/orders/[token]/result` plus `/orders/[token]` result client and `/store/orders/*` rewrites; docs says `components/CheckoutModal.tsx` but actual is `components/Orders/CreateOrderModal.tsx`; docs says guest info step but code member-gates cart continue. Currency formatting hardcodes `formatPrice` (`fa-IR` + `تومان`) in `lib/utils.ts`, and some order pages display raw `${order.total_amount}`; must not be assumed as final currency presentation (UQ-003).
- **Required change**: Preserve all transactional logic, amounts, status lifecycles, gateway/full-redirect/refetch behavior, and server-authoritative checks. Localize static UI, apply semantic theme tokens, keep callback compatibility paths working (unprefixed routes remain reachable through locale middleware default/route wrappers), and defer currency/null-price presentation changes to UQ-003/UQ-004 approval.

### 8. Data normalization at domain boundaries
- **Actual**: Confirmed `lib/addresses.ts` `normalizeAddress()`/`toId()` handle province/city id vs nested object. `lib/api-client.ts` normalizes errors (`ApiError`, `fieldErrors`, backend detail); `lib/blog.ts` normalizes author/category; SEO date normalization in `lib/seo/dates.ts`. Some proxy routes have duplicated error fallback strings.
- **Required change**: Keep normalization at fetch/module boundaries. Normalize locale/router data and backend entity shapes at `lib/store.ts`, `lib/cart.ts`, `lib/wishlist.ts`, `lib/checkout.ts`/services where needed; do not change wire contracts or calculate/convert prices. Remove/ignore Collections fields at boundary without errors.

### 9. SEO, caching, and environment-variable conventions
- **Actual**: `lib/seo/site.ts` is canonical origin/path source (env precedence `NEXT_PUBLIC_SITE_URL` → `NEXT_PUBLIC_REFERER` → `NEXT_PUBLIC_FRONTEND_BASE_URL` → legacy `PRODUCTION_SITE_URL = https://adagiostyle.ir`), with Adagio constants (`SITE_NAME`, descriptions, logo, social profiles `adagio_style`, `adagiostyle.ir`), legacy `/store` canonical rewrites. `lib/seo/metadata.ts` builds canonical/OG/twitter without hreflang/alternates; `lib/seo/schema.ts` has hardcoded Adagio organization address/email/phone/social/blog strings and `toIrr`/Toman assumption; `lib/seo/sitemap.ts` includes Collections URLs and static Persian names; `app/sitemap.ts` revalidates 300s; `app/robots.ts` disallows private paths without locale variants; `app/api/revalidate/route.ts` validates Bearer/`x-revalidate-secret`, accepts `product|collection|category|post|all`, tags/paths legacy `/store` and canonical product path, supports 401/503, preserves contract tests. `.env.exampel` documents backend/frontend/referer + optional site URL and `SEO_REVALIDATE_SECRET`.
- **Discrepancy vs docs**: ARCHITECTURE env table omits `NEXT_PUBLIC_SITE_URL` and `SEO_REVALIDATE_SECRET`; docs `docs/seo-revalidation.md` still uses legacy Adagio domain examples; `lib/seo/site.ts` production fallback is legacy Adagio domain; `next.config.ts` images allow legacy `api.adagiostyle.ir` plus stale IP; sitemap includes Collections.
- **Required change**: Make Jolfa domain/brand canonical defaults (`https://jolfa-coffee.com` fallback, env override preserved), remove legacy Adagio SEO/contact/address/social data, localize metadata/canonical/hreflang/sitemap, exclude Collections, revalidate locale path variants while preserving documented payload/tag/secret contract; derive allowed image host from configured backend URL without changing env vars in this phase; preserve 300s fallback and non-production `X-Robots-Tag: noindex, nofollow` header behavior.

### Documentation discrepancies summary
`ARCHITECTURE.md` and `ARCHITECTURE.fa.md` are useful but outdated in these areas: route filenames/paths (`/product/[slug]`, `/orders/result/[token]`, `/store/collection/[slug]`, `/cart`/`/wishlist` physical vs rewritten), guest wishlist/checkout claims vs actual member-gated code, missing split `/api/auth/addresses/get|post` routes, missing SEO/backend-client/api-client/audio/revalidate/blog modules, missing `NEXT_PUBLIC_SITE_URL`/`SEO_REVALIDATE_SECRET`, outdated font list/names, and non-existent `components/CheckoutModal.tsx` (actual `components/Orders/CreateOrderModal.tsx`). These docs will be updated in the polish phase after implementation closure; do not treat outdated statements as requirements that override `docs/backend.yaml`, the constitution, or the approved spec.

## Technical Decisions (Phase 0 Research Summary)

See [research.md](./research.md) for full decisions/rationale/alternatives. Key decisions:

1. **Localized routing with existing Next.js App Router**: Use `app/[locale]` route tree + `middleware.ts` to rewrite unprefixed default `fa` paths internally to `/fa/...`, redirect explicit `/fa/...` to unprefixed canonical URLs, allow `/en`, `/ar`, `/ru`, reject unsupported prefixes with configurable policy pending UQ-011, and keep `/api/*` unprefixed. Validate ISR/static build behavior with all routes during implementation.
2. **No new i18n dependency**: Typed in-repo dictionaries (`fa`, `en`, `ar`, `ru`), locale config (`code`, `dir`, `urlPrefix`, `backendLang`, native label, `ogLocale`), server/client lookup helpers, and locale-aware link/switch helpers. No `Accept-Language` redirect; URL determines locale (A-002).
3. **Translation ownership**: Backend dynamic content (`title`, `description`, categories, posts, localized API fields) is rendered verbatim after fetching with documented `lang` where supported; frontend dictionaries own navigation/buttons/forms/validation/static pages/notifications/error/empty/loading labels. Missing translations use approved fallback policy only after UQ-007/UQ-008/UQ-009 decisions; no machine translation.
4. **Theme tokens from approved mapping**: Implement CSS custom properties in `app/globals.css` for both `light` and `dark` using the exact eight-color palette and exact semantic token roles recorded in spec §“Proposed Light/Dark Semantic Color-Token Mapping” (now treated as user-approved fixed mapping per planning directive). Use class/data attribute on `<html>` with pre-hydration inline script, localStorage persistence, system-scheme default, visible navbar toggle. No color inversion; include required dual focus ring, feedback, disabled-proposed tokens; do not introduce new brand colors.
5. **Catalog/API localization**: `lib/store.ts` accepts `lang`, passes it only to endpoints documenting `lang`; add documented `in_stock` filter and remove collection parameters/usage; locale included in cache URL/query and client query keys; revalidation invalidates all locale path variants using existing tags. BFF cart/wishlist proxies forward documented `lang` query while preserving cookies/CSRF and response schemas.
6. **Route migration preserving old URLs**: Canonicalize catalog to `/products` (and `/products/[slug]`, `/categories`, `/blog`, etc.) per spec; keep legacy `/store/...` redirects/rewrites where safe, and keep unprefixed payment callback paths functional via middleware/default locale handling until UQ-013 policy is approved.
7. **Collections removal**: Delete collection routes/components/links/nav/footer/home/showcase/recommendation filter/sitemap entries and collection API calls from customer-facing code; ignore `collections`/`collections_list` fields safely in product payloads; keep `collection` revalidation payload compatibility (accepted, no UI exposure).
8. **Business behavior preservation**: No changes to pricing calculations, cart math/rules, payment methods/conditions/redirect/callback/authoritative refetch, orders/invoices lifecycle/statuses, auth/OTP/session/CSRF. Only presentation/locale/theme/accessibility changes; price display boundary waits on UQ-003/UQ-004 rather than adopting legacy `تومان`/`fa-IR` formatting or inventing currency.
9. **Legal/brand content**: Replace legacy Adagio static names/contact/addresses/social/reviews/newsletter claims only with approved Jolfa inputs; no fabricated content. Keep placeholders/omit unsupported claims until UQ-005/UQ-006/UQ-007/UQ-014/UQ-015 approvals.

## Requirement and Acceptance Traceability

Detailed task-level mapping is in [tasks.md](./tasks.md). High-level mapping:

| User Story | Spec FR/AC coverage | Primary implementation phase |
|---|---|---|
| US1 Catalog discovery | FR-002, FR-003, FR-005, FR-010, FR-016; AC-001, AC-002, AC-004, AC-006, AC-010, AC-011 | Foundational + US1 phase |
| US2 Product detail & backend pricing | FR-004, FR-004/PR-001–009, FR-014/015; AC-003, AC-009, AC-012 | US2 phase (currency/null price blocked by UQ-003/UQ-004) |
| US3 Language switching & UI localization | FR-006, FR-010, ML-001–013; AC-001, AC-004, AC-010 | Foundational + US3 phase |
| US4 Light/dark theme | FR-008, NFR-001, TH-001–010, DS-001–010; AC-005, AC-010 | Foundational tokens + US4 phase |
| US5 Responsive experience | FR-009, RS-001–007; AC-006 | US5 phase + all story phases |
| US6 About Us | FR-007, AU-001–007; AC-007, AC-011 (no international promise), AC-010 | US6 phase (map/translations blocked by UQ-006/UQ-007) |
| US7 Multilingual SEO | FR-011, SEO-001–009, NFR-004/NFR-006; AC-008, AC-011 | US7 phase |
| US8 Existing capabilities preserved | FR-006, FR-012, FR-016, FR-017, FR-019, EX-001–010, SX/CS; AC-009, AC-011, AC-013 | Foundational + US8 + Polish |
| Global scope / Collections | FR-001, FR-014, FR-018, SX-001; AC-001, AC-012 | Foundational + Polish audit |

## Separation of Workstreams

### Existing functionality to preserve (no behavior rewrite)
- Same-origin BFF proxy with cookie/CSRF forwarding (`app/api/**`, `lib/backend-client.ts`, `lib/api-client.ts`, `utils/forwardSetCookie.ts`).
- Phone+OTP auth/session/logout/profile/addresses membership gating; fail-closed `useMembership`; existing `useMe` cache semantics.
- Guest cart cookie, cart add/update/remove, order creation handoff, membership-gated purchase/checkout (match actual code), payment gateway selection/full redirect/callback/refetch, orders list/detail/edit/cancel/items, invoice amounts/statuses.
- Direct server catalog fetching/cache tags/ISR, React Query provider/query keys, domain type/lib/hooks/services/components structure, data boundary normalization.
- Existing tests (`app/api/**/*.test.ts`, `lib/seo/*.test.ts`, component tests) and build/lint expectations.
- Existing non-collection surfaces per spec EX-001–EX-010 (auth, cart, wishlist current member behavior, orders/checkout/payment, audio teaser, gallery, blog, static pages, footer badges handling); preserve current behavior even where docs are inaccurate.

### Frontend functionality to implement/modify
- Locale route tree/middleware/layout with `lang`/`dir`, translation dictionaries/context.
- Brand constants/assets references and complete legacy Adagio customer-facing purge (UI/metadata/SEO/static content/assets links).
- Theme CSS tokens from approved palette/mapping, provider/persistence script, visible navbar toggle, component/state token migration.
- Localized catalog/product/category/blog/static pages; documented filters/orderings (`in_stock` where exposed, no invented filters); dynamic `lang` requests; localized metadata.
- About Us page with approved Persian copy/stats/Instagram, safe map/translation gating.
- Localized SEO (canonical/hreflang/OG/structured data/sitemap/robots) and localized revalidation path handling.
- Collections removal, legacy route redirects/cleanup, responsive/accessibility fixes, test coverage, docs updates.

### Backend dependencies (do not change backend)
- Currency metadata/format decision (UQ-003); nullable price behavior (UQ-004); missing feature/language support decisions (UQ-005/UQ-009/UQ-010); product specifications/media translation contract (UQ-008); sitemap pagination/language behavior (UQ-012); localized callback redirect (UQ-013); Jolfa backend SEO content (`meta_tag`, `json_ld`, `breadcrumb_ld`, `site-schema`) and production origin (D-005/UQ-012).
- Backend must call existing `POST /api/revalidate` after commits with `SEO_REVALIDATE_SECRET`; no backend file/env modifications in this work.

### Decisions requiring product-owner approval
UQ-003 through UQ-015 as detailed below; plus reconciliation of spec UQ-017 status (mapping is called user-approved by this planning directive while spec text still records pending approval — treat recorded mapping as fixed/normative, do not redesign; update status wording in a docs reconciliation task if approved).

## Testing and Regression Strategy

- **Existing regression**: Run `npm run test` (all existing Vitest suites, especially `app/api/revalidate/route.test.ts`, auth/cancel/pay route tests, `lib/seo/*.test.ts`, `lib/api-client.test.ts`, `utils/variant.test.ts`, `components/seo/JsonLd.test.tsx`); preserve behavior except intentional brand/locale/Collections changes with tests updated to new contract.
- **Unit/contract tests (no new dependencies)**:
  - `lib/i18n` locale config existence/completeness (every key in all 4 dictionaries, no missing/empty), locale path/switch helpers preserve slug/query, RTL/LTR metadata.
  - Theme token unit/static checks against exact palette/token values recorded in spec; persistence/fallback behavior; no dark-only assumptions; contrast sanity checks where automated.
  - `lib/store.ts` query builder includes `lang` only on documented params, documented filters/ordering/pagination, excludes collections; cache keys/tags preserve 300s behavior.
  - BFF proxy tests for cart/wishlist `lang` forwarding and cookie/CSRF retention; existing auth/payment route tests.
  - SEO metadata tests for localized canonical/hreflang/OG/robots; sitemap excludes Collections/private/inactive and includes locale URLs/alternates; revalidation accepts documented payload incl. `collection` compatibility and invalidates all locale paths; legacy Adagio strings/domains absent from Jolfa SEO output.
  - Component tests for LanguageSwitcher, ThemeToggle, localized nav/menu/footer, localized product card/detail/actions/error/empty states, About content/Instagram, cart/order/auth static UI localization; UI interactions preserve existing behavior and React Query hooks.
- **Acceptance/QA matrix**: 4 locales (`fa` unprefixed, `/en`, `/ar`, `/ru`) × 2 themes × 2 directions × mobile/tablet/desktop/large-desktop; verify all AC-001–AC-013, keyboard/focus, WCAG contrast, no horizontal overflow, mixed-direction values, no Collections/Adagio/international-delivery claims, and all preserved flows. Blocked acceptance scenarios (UQ-003/004 About etc.) are explicitly marked not-yet-accepted until decisions.
- **Build/quality gates**: `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm run test`; quickstart scenarios in [quickstart.md](./quickstart.md).

## Open Decisions & Implementation Blockers

| ID | Decision | Impact / planning status |
|---|---|---|
| UQ-003 | Currency identity/format/scale/metadata | **Blocking** for final price formatting, cart/order display, structured-data price currency (AC-003/PR-005/PR-009). Plan keeps backend price values untouched and isolates display boundary; do not assume Toman/locale currency. |
| UQ-004 | Null price display/purchase behavior | **Blocking** for null-price product UX/purchase gating (AC-003/PR-006). Do not render `0`/guessed price; task gated on approval. |
| UQ-005 | Retained features lacking backend support (reviews UI, footer badges, contact, newsletter, error display) | **Blocking for those surfaces' final behavior/content**; existing features preserved, no fabricated endpoints/success; existing newsletter fake-success must not be expanded into production claim without approval. |
| UQ-006 | About location/coordinates, map provider/fallback | **Blocking** for interactive map/structured data address; build approved text/stats/Instagram without fake map/pin; map task gated. |
| UQ-007 | Approved About `en`/`ar`/`ru` translations + fallback | **Blocking** for non-Persian About publication; no invented/machine-translated marketing copy; framework ready, content gated. |
| UQ-008 | Product specs fields, media metadata translation, missing translation fallback | **Blocking** for specifications UI/translation fallback; use only documented fields; no invented specs; task gated. |
| UQ-009 | Localization gaps on non-`lang` endpoints and backend errors | **Constraint/blocker for exact dynamic-string/error UX**; localize frontend-owned UI, pass `lang` only where documented, display backend values verbatim; error localization policy needs approval before finalizing. |
| UQ-010 | Wishlist guest vs auth policy | **Non-blocking constraint**: current code is member-gated (`useWishlist` enabled only with `me`) and matches OpenAPI required cookieAuth; preserve existing behavior; confirm before any change; architecture doc guest claim is outdated. |
| UQ-011 | Shared slugs, blog language/slug policy, unsupported locale URL behavior | **Partially blocking**: product/category shared slugs assumed by backend (no localized slug field) and can be used under locale prefix; unsupported prefix behavior and blog localized slug mapping need approval. Middleware policy isolated/configurable; default safe not-found handling pending confirmation. |
| UQ-012 | SEO origin, `x-default`/hreflang/indexability, post sitemap language, backend Jolfa SEO content | **Partially blocking**: use official `https://jolfa-coffee.com` default with env override and A-003 `x-default`/alternates proposal; backend SEO content/domain/indexability requires owner/backend confirmation before production SEO acceptance. |
| UQ-013 | Localized payment callback routing | **Blocking for locale-preserving callback UX**: backend redirects unprefixed result paths; keep compatibility entry points/default locale handling working; do not invent callback URL changes; locale recovery policy needs approval. |
| UQ-014 | Brand assets, contact/legal/details, structured data org info | **Blocking for final logo/OG/contact/legal/contact page/structured data**: use text brand identity + approved palette now; remove legacy Adagio content; do not fabricate Jolfa logo/contact/legal/address. |
| UQ-015 | Approved domestic-only purchase communication | **Blocking for final localized messaging**: avoid international delivery claims; no approved replacement wording yet; tasks keep copy truthful/neutral and mark final copy gated. |
| UQ-016 | Incomplete black color `0000 → #000000` | **Resolved**: complete eight-color palette includes Black `#000000`. |
| UQ-017 | Light/Dark semantic color mapping | Per current planning directive, recorded mapping is treated as **user-approved and fixed**; preserve exactly as recorded in spec; reconcile spec status label from pending to resolved as a documentation action (no mapping redesign). |

## Technical Risks and Migration Concerns

- **Route migration** (`app/store/*` physical routes, next.config rewrites/redirects, payment callback unprefixed paths): risk of broken bookmarks, sitemap/SEO regressions, or locale middleware conflicts; mitigate with explicit redirect map, route tests, metadata/canonical tests, and callback compatibility checks (UQ-013).
- **Shared layout / static rendering**: moving root layout into `[locale]` and using middleware rewrites must preserve ISR/cache tags and avoid accidental dynamic rendering; validate build output/cache behavior for all locales in implementation.
- **Token migration**: legacy dark-only hardcoded classes/colors are widespread; incomplete replacement can create unreadable contrast or mixed themes; enforce CSS-variable semantic classes and audit every route/component; never alter approved mapping values.
- **Localization leakage**: Persian hardcoded strings, RTL assumptions, and static metadata exist in many pages/components; central dictionary + lint/audit search for non-dictionary strings and hardcoded `dir`/`lang` is required.
- **Backend localization gaps/currency**: non-`lang` endpoints still return backend-language content and backend prices lack currency metadata; blockers UQ-003/UQ-009 prevent pretending full localization/price finalization.
- **Collections leakage**: backend still returns collection fields and legacy code has collection routes/links/recommendations/sitemap; remove UI/API usage and test that product payload collection fields are ignored.
- **Legacy brand/SEO content**: hardcoded Adagio data in `lib/seo/site.ts`, `lib/seo/schema.ts`, homepage, about/contact/terms/order-guide/footer/images/OG route; frontend-only removal must not fabricate replacement company/legal/contact details (UQ-014) and backend SEO fields need Jolfa data (D-005).
- **Static/unbacked features**: newsletter local toast, contact static data, hardcoded homepage reviews; must not present false API behavior or invented content (UQ-005/UQ-014).
- **Test/quality risk**: existing tests encode Persian strings/Adagio URL assumptions; intentionally update tests to Jolfa contract while retaining behavioral regression coverage.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No constitution violations or unjustified complexity. The locale route tree and middleware are added to satisfy the approved multilingual URL requirement while preserving the existing App Router/BFF/server-fetching patterns; no new dependency or architectural replacement is introduced.
