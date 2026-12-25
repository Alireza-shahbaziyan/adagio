# Quickstart: Jolfa Coffee Storefront Validation

**Feature**: `specs/001-jolfa-coffee-storefront/spec.md` | **Plan**: [plan.md](./plan.md) | **Branch**: `jolfa-coffee`

This is a validation/run guide for the future implementation. It does not contain implementation code and does not authorize env/dependency/backend changes. Do not commit or switch branches.

## Prerequisites

- Working directory: repository root `G:\online-shop` (or equivalent).
- Branch: `jolfa-coffee`; preserve pre-existing uncommitted changes (`.gitignore`, `docs/backend.yaml`, `public/jolfa-coffe/`, `specs/`).
- Node.js 22+, existing dependencies installed (do not install/update dependencies for this feature).
- Existing configured `.env.local` values (do not change env variables):
  - `NEXT_PUBLIC_BACKEND_BASE_URL` reachable backend.
  - `NEXT_PUBLIC_FRONTEND_BASE_URL`, `NEXT_PUBLIC_REFERER`, optional `NEXT_PUBLIC_SITE_URL`.
  - Server-only `SEO_REVALIDATE_SECRET` for revalidation checks.
- Reference contracts:
  - [routes-and-seo.md](./contracts/routes-and-seo.md)
  - [backend-integration.md](./contracts/backend-integration.md)
  - [design-system.md](./contracts/design-system.md)
  - [data-model.md](./data-model.md)
  - `docs/backend.yaml`, `docs/seo-revalidation.md`

## Quality commands (after implementation)

```bash
npm run test
npm run lint
npx tsc --noEmit
npm run build
npm run dev   # http://localhost:3030
```

Expected: no TypeScript/lint errors; all Vitest tests pass (existing regression + new tests); production build succeeds; no new dependencies in `package.json`/lockfile; no env file diffs; no backend changes.

## Validation scenarios

### 1. Brand, locale routes, direction (AC-001, AC-004, AC-012)
- Open `/`, `/products`, `/en/products`, `/ar/products`, `/ru/products`, plus `/en/`, `/ar/`, `/ru/` equivalents for categories/blog/about/cart/login/orders as retained.
- Confirm Persian default has **no** prefix; `/en`, `/ar`, `/ru` prefixes work; explicit `/fa/...` redirects to unprefixed canonical (if middleware policy implemented).
- Inspect document `html[lang]`/`html[dir]`: `fa`/`ar` → `rtl`, `en`/`ru` → `ltr`.
- Scan visible UI/metadata/assets/footer/nav for `Adagio`/`آداجیو`/`adagiostyle` legacy leakage: expected 0 (sanctioned approved-fallback/pending content exceptions documented in UQ items only).
- Verify no collection route/link/filter/showcase/recommendation/sitemap appears; `/collections`/legacy collection UI absent from customer flows; product payload collection fields do not break product pages.

### 2. Localized catalog & categories (AC-002, AC-004, AC-006, AC-011)
- On each locale `/products`: verify active backend products, localized title/description via documented `lang` query, backend prices displayed, filters/search/ordering/pagination only use documented params (`category`, `featured`, `in_stock`, `lang`, `ordering`, `page`, `page_size`, `search`), no Collections filter, no invented filters/sorting.
- Verify category list/detail localized, hierarchy/images (`image_dark` used in dark theme where present, fallback otherwise), category product listing uses paginated `/products?category=slug`.
- Switch locale from filtered/paginated page: slug + valid query params preserved, page/query behavior correct.
- Verify no copy/badge implies international delivery; purchasing remains existing domestic process only.

### 3. Product detail & pricing integrity (AC-003, AC-009)
- Open localized product detail: localized backend title/short description/description/category/images/variants/stock/audio as supplied; no invented specs/fields; no collection breadcrumb/links/recommendation based on collections.
- Variant prices/compare prices match backend values; compare price shown only when non-null and greater; no client-side conversion/hardcoded price; out-of-stock variants/actions blocked per existing rules.
- **Blocked scenarios pending decisions**: UQ-003 currency label/format and UQ-004 null-price/purchase behavior. Do not mark price UX fully accepted until approved; verify no `0`/guess/legacy Toman assumption is newly introduced.
- Verify product recommendations use documented non-collection product-list query.

### 4. Localization, language switcher, RTL/LTR (AC-001, AC-004, AC-010)
- From main page, switch all four languages via navbar/mobile switcher; labels in native language; equivalent route/slug/query preserved.
- On `en`/`ar`/`ru` pages confirm no untranslated Persian frontend UI in nav/buttons/forms/validation/loading/empty/error/static metadata; dynamic backend content displayed verbatim (do not expect frontend translation).
- Verify directional mirroring (navigation, drawers, pagination, forms, breadcrumbs, icons) and mixed values (SKUs, slugs, phones, prices) readable in RTL/LTR.
- Confirm backend requests include `lang` only on documented endpoints (products/categories/cart/wishlist/blog/reviews where used); no `Accept-Language` reliance.

### 5. Theme system (AC-005, AC-010)
- Confirm visible accessible theme switch in main navigation on desktop/mobile across pages/locales; keyboard operable with localized label.
- Toggle Light/Dark; verify exact palette/semantic mapping from [design-system.md](./contracts/design-system.md) (backgrounds, surfaces, text, borders, buttons, links, hover/active/focus/disabled/feedback, nav, product cards, forms, dialogs, footer); no simple inversion; dual focus ring visible; both themes readable and WCAG 2.1 AA for checked pairs.
- Reload/navigate/switch locale: preference persists where storage available; verify first paint without wrong-theme flash; with storage unavailable session still switches and falls back without errors.
- Verify theme switch does not break RTL/LTR layout or localized text.
- Proposed derived alpha tokens (`border-subtle`, disabled tokens, scrim) must match recorded values and not introduce new brand hues.

### 6. Responsive coverage (AC-006)
- At 320–430 px, 768–1024 px, 1280–1440 px, ≥1920 px across all four locales, both themes, both directions: no horizontal page scroll, no clipped content/unreachable primary controls; touch targets usable; images adapt without distortion.
- Cover home, catalog, filters/pagination, product detail/gallery/variants, about/stats/map slot, cart, checkout/order dialogs, orders/order detail/payment result, login/OTP/profile/address forms, blog/article, contact/terms/order-guide, error/loading/empty states, footer/mobile bottom nav.
- Check long Russian strings and RTL Arabic/Persian wrapping.

### 7. About Us (AC-007; blocked parts UQ-006/UQ-007)
- Open `/about`: exact approved Persian quote from spec AU-001, statistics 120+ daily customers / 97% satisfaction / 5+ years experience, official Instagram link `https://www.instagram.com/jolfa_coffee` safe external/accessibly labeled, Jolfa branding, no Adagio content, structured data Jolfa-safe.
- Confirm no fake map pin/address/coordinates while location inputs are absent; map renders only once UQ-006 approved with accessible fallback.
- Non-Persian About shows only approved translations; verify fallback behavior per UQ-007 once decided; no machine-invented marketing content.

### 8. SEO, metadata, sitemap, structured data, revalidation (AC-008)
- Inspect page head/source for each locale: self-referencing canonical per locale, hreflang alternates `fa`/`en`/`ar`/`ru` + `x-default` (per approved UQ-012 policy), localized title/description/`og:locale`/OG/twitter, backend `meta_tag` respected where present, `is_indexable=false`/draft/private noindex.
- Verify Jolfa domain/brand defaults; no `adagiostyle.ir`/Adagio metadata/structured data references in transformed output; backend legacy SEO fields flagged via D-005 until backend updated.
- Fetch `/sitemap.xml`: localized public product/category/static/post URLs with alternates where supported; excludes Collections/private/inactive/draft/API; 300s fallback configured; `lib/seo/sitemap.ts`/`app/sitemap.ts` tests pass.
- Fetch `/robots.txt`: private paths incl. locale variants disallowed, sitemap URL Jolfa origin; non-production responses carry `X-Robots-Tag: noindex, nofollow`.
- Missing product/category returns localized not-found/noindex metadata, not indexable soft-404.
- Revalidation: test `POST /api/revalidate` with missing/invalid secret → 401; unset server secret → 503; valid `product|category|post|all` with/without slug → 200 and tags/paths include locale variants; `collection` payload accepted for compatibility without exposing Collections UI; no secret in browser/public env.
- Check `/og` returns Jolfa-branded OG image with approved palette/brand, no legacy Adagio.

### 9. Existing features and business logic regression (AC-009, AC-011, AC-013)
- Authentication/profile/addresses: OTP login flow, session/cookie/CSRF forwarding, profile update, province/city address forms; errors/loading/empty localized; existing auth route tests pass.
- Cart: guest cart cookie works; add/update/remove, quantities, backend totals/items display; member-gated continue-purchase behavior preserved (current code behavior; UQ-010 confirmation); cart proxy `lang` forwarding tested; no calculation/logic rewrite.
- Checkout/payment/orders/invoices: existing order creation, list/detail, address update, item edits, cancel, gateway list/auto-select, pay redirect, callback result refetch authoritative status, statuses/amounts unchanged; no international checkout/shipping/payment/tax or B2B/MOQ/quotes; all existing route tests pass.
- Wishlist: current member-gated UI/API preserved (no guest wishlist added without UQ-010 approval), localized static UI, `lang` forwarding where documented.
- Blog/audio/gallery/footer badges/static pages: blog localized `lang` fetch and content rendering; audio teaser/proxy works, audio fields verbatim; gallery displayed with localized labels; footer badges unchanged/no invented public usage; contact/terms/order-guide Jolfa framing with approved content only; newsletter must not claim real API-backed subscription without approval.
- Verify no Collections API/UI usage remains; no bot/Torob endpoints called from frontend.

### 10. Accessibility baseline (AC-010)
- Keyboardable nav/language/theme/dialogs/forms; visible dual-ring focus; semantic landmarks/headings; localized accessible names; meaningful image alts from backend/static; no keyboard traps; readable contrast in both themes, both directions, all locales.
- Run available automated accessibility audit manually/browser tooling (no new dependencies required for planning; add tests only within existing stack).

## Known blocked acceptance expectations

Until product-owner/backend approvals are recorded, do not mark these complete:
- Currency formatting and structured-data price/currency (UQ-003).
- Null-price display/purchase behavior (UQ-004).
- Retained-feature handling lacking backend support (UQ-005).
- About map/location/structured-data address (UQ-006) and non-Persian About translations/fallback (UQ-007).
- Product specifications/translation fallback beyond documented fields (UQ-008).
- Exact dynamic-string/error localization UX on non-`lang` endpoints (UQ-009).
- Unsupported-locale URL and blog locale/slug policy (UQ-011).
- Production SEO origin/alternates/indexability/backend Jolfa SEO content (UQ-012).
- Localized payment callback routing/locale preservation (UQ-013).
- Final brand assets/contact/legal/structured-data details (UQ-014) and approved domestic-only messaging (UQ-015).
- Spec status wording for UQ-017 (mapping treated as approved/fixed per current directive; preserve recorded mapping values exactly).
