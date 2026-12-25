# Jolfa Coffee — Implementation Plan

**Branch:** `jolfa-coffee`  
**Status legend:** Pending · In Progress · Completed · Blocked  
**Reference:** `specs/001-jolfa-coffee-storefront/*`, `docs/backend.yaml`, `docs/seo-revalidation.md`, and the Phase 1 audit.

## Resolved implementation decisions

1. **Theme mapping:** The detailed mapping in `contracts/design-system.md` is used as the normative baseline (priority 2 in the brief). The contradictory "pending" wording in `spec.md`/constitution is treated as superseded for implementation; the contract values (including derived alpha tokens) are implemented exactly.
2. **Currency:** No currency code/symbol/scale is assumed. Backend amounts are displayed as neutral locale-formatted numbers; null prices render a localized unavailable state and block purchasing of that variant. No Toman→Rial conversion and no Offer/priceCurrency is emitted in structured data.
3. **International purchasing:** Existing Backend purchasing flow is preserved on all locales; no locale/IP gating is introduced. A localized factual notice states that online ordering is limited to the domestic market and no international shipping is offered.
4. **About Us:** Exact Persian story is shown on all locales. Non-Persian pages show the Persian original with a notice that an approved translation is not yet available and are `noindex`. No map/address/contact details are fabricated.
5. **Unbacked features:** Newsletter/contact submission workflows are not implemented. Contact is an informational page with the verified Instagram account. Legal/order-guide pages use conservative, factual localized content only.
6. **Localization gaps:** `lang` is forwarded only to documented endpoints. Backend-owned values/errors without `lang` are rendered verbatim; frontend-owned text is localized.
7. **Blog locale/slug:** Same backend slug is used; detail requests pass `lang`; canonical/indexability follows the returned post `language` when present. Unknown locale-like prefixes result in a localized 404, never a Persian page.
8. **Payment callback locale:** Backend callback URLs remain unprefixed. Middleware restores a previously visited non-default locale for `/orders/{token}/result` and `/orders/result` using a non-sensitive `jolfa-locale` cookie; otherwise defaults to `fa`. Payment/verification logic is unchanged.
9. **Brand assets:** Inspected `public/jolfa-coffe/` (logo, beans, two roastery/factory photos) and use them as the available brand assets. No new brand assets are fabricated.
10. **Tests:** No new tests are written and the test suite is not run. Existing test files are preserved; TypeScript compatibility is kept where practical.

## Tasks

| ID | Task | Objective / files | Dependencies | Completion criteria | Risks | Status |
|---|---|---|---|---|---|---|
| T01 | Architecture preparation & plan | This document; route/routing decision; verify Next.js 15 behavior | Audit | Plan written, boundaries recorded | Docs/test compatibility | Completed |
| T02 | Brand constants, locale config & dictionaries | `lib/brand.ts`, `lib/i18n/*` (config, routing, messages fa/en/ar/ru, server/client helpers) | T01 | 4 locales typed, RTL/LTR mapping, parity enforced by TS | Translation completeness | Completed |
| T03 | Middleware & canonical routes | `middleware.ts`, `next.config.ts`, `app/[locale]/**`, remove root layout/old route trees | T02 | `/products`, `/en/products`, `/ar/products`, `/ru/products`; legacy redirects; callback locale restoration | Next routing precedence, static build | Completed |
| T04 | Design system & themes | `app/globals.css`, `lib/theme.tsx`, `lib/theme-script.ts`, `components/ThemeToggle.tsx`, UI primitives | T01 | Exact light/dark semantic tokens, persistence, pre-hydration script, no hardcoded colors in active UI | Contrast, token specificity | Completed |
| T05 | Theme & query providers + locale provider | `lib/providers.tsx`, `lib/i18n/client.tsx`, layout integration | T02, T04 | Providers work in all pages; language/theme persist; RTL/LTR attrs | Hydration mismatch | Completed |
| T06 | Pricing layer & type alignment | `lib/price.ts`, `lib/orders.ts`, `types/*`, `lib/store.ts`, `lib/blog.ts`, `lib/gallery.ts`, API search route | T02 | Neutral numeric price, null safety, documented fields only, no collections | Existing tests compile | Completed |
| T07 | BFF locale forwarding & client services | `app/api/cart/**`, `app/api/wishlist/**`, `lib/cart.ts`, `lib/wishlist.ts`, `lib/queryKeys.ts`, hooks | T02, T06 | `lang` forwarded only for documented endpoints; cookie/CSRF intact; keys locale-aware | Preserve invalidation | Completed |
| T08 | Header, footer, nav, search, shell | `components/Navbar/*`, `components/Footer.tsx`, `components/MobileNavBottom/*`, `components/SearchDialog.tsx`, `components/LanguageSwitcher.tsx`, `components/MobileMenu` etc. | T02, T04, T05, T06 | Localized, theme/language controls, Jolfa branding, no Adagio/collections | Mobile responsiveness | Completed |
| T09 | Home page | `app/[locale]/page.tsx`, home sections/components | T08 | Jolfa hero, approved stats, real products/categories/blog/gallery, no fake content | Backend failures during build | Completed |
| T10 | Product catalog | `app/[locale]/products/page.tsx`, `components/Store*`, `ProductCard/*`, `hooks/useQuickAdd.ts` | T06, T08 | Search/category/featured/stock/ordering/pagination, empty/error/loading, out-of-stock last by backend | Query state preservation | Completed |
| T11 | Product detail | `app/[locale]/products/[slug]/page.tsx`, `components/ProductPage/*`, `ProductAudioTeaser`, audio route | T06, T08 | Localized detail, variants, stock, neutral prices, audio, wishlist/cart, non-collection recommendations | Null price, variant labels | Completed |
| T12 | Categories | `app/[locale]/categories/**`, category components, updated category types | T06, T08 | Category list/detail localized, children, theme-aware image, category products via catalog | Backend category failure | Completed |
| T13 | About Us | `app/[locale]/about/page.tsx`, `lib/brand.ts` | T05, T08 | Exact Persian story, 3 stats, Instagram, no fake map/contact; non-fa fallback notice/noindex | Official translations absent | Completed |
| T14 | Blog & blog detail | `app/[locale]/blog/**`, `lib/blog.ts`, `components/blog/*`, sanitizer | T06, T08 | Localized list/detail, lang requests, safe HTML, no collections/Adagio, related products | Missing translations/slugs | Completed |
| T15 | Contact, legal, order guide | `app/[locale]/contact-me`, `terms`, `order-guide` | T08 | Informational only, verified content, domestic notice, no fake workflows | Content approval pending | Completed |
| T16 | Cart, Wishlist, Auth, Profile, Addresses UI | `components/CartView.tsx`, `Auth/*`, `Profile/*`, `Addresses/*`, `Wishlist/*`, `lib/addresses.ts`, `lib/locations.ts`, pages | T05, T07 | Localized UI, tokens, preserved logic and member gating, login redirects locale-aware | Sensitive flows | Completed |
| T17 | Orders, checkout, payment result UI | `components/Orders/*`, `app/[locale]/orders/**`, `types/checkout.d.ts`, `lib/orders.ts`, `services/orders.service.ts` | T05, T06, T07 | Documented order fields (`items_count`, `title`, `unit_price`, `total_price`), localized UI, preserved flow/callback | Order shape drift | Completed |
| T18 | SEO & structured data | `lib/seo/*`, `app/sitemap.ts`, `app/robots.ts`, `app/og/route.tsx`, `app/api/revalidate/route.ts` | T02, T03, T09–T17 | Localized metadata, canonical/hreflang/x-default, safe Product JSON-LD, no collections/Adagio, revalidate contract | Backend SEO fields legacy | Completed |
| T19 | Media configuration & accessibility polish | `next.config.ts`, `app/api/audio/route.ts`, focus states, responsive checks | T03, T11 | Backend image/audio hosts from env, no overflow, keyboard/focus, reduced motion | Deployment env differences | Completed |
| T20 | Documentation & cleanup | `ARCHITECTURE.md`, `README.md`, `.env.exampel`, `docs/*`, plan status; remove obsolete Adagio/Collection code/assets references | T03–T19 | Active code free of Adagio/collections; docs match architecture and unresolved items | Preserving user files | Completed |
| T21 | Static verification | `npx tsc --noEmit`, `npm run lint`, `npm run build` (no tests) | T20 | Type/lint/build pass or failures documented with root cause | Backend unavailable at build | Completed |
| T22 | Final report | Concise Persian delivery report | T21 | Completed/partial/blocked status clearly stated | — | Completed |

## Progress log

- T01?T20 completed: architecture, locale routing, dictionaries, theme tokens/provider, brand migration, shared shell, all public pages, commerce UI localization, price boundary, order contract alignment, SEO/sitemap/robots/OG/revalidation, media configuration and documentation are implemented.
- T21 completed:
  - `npx tsc --noEmit` ? passed with no errors.
  - `npm run lint` ? passed with no errors or warnings.
  - `npm run build` ? passed; 64 pages generated with middleware compiled.
  - Runtime smoke checks (production server): /, /en, /ar/products, /ru/about return 200 with correct lang/dir; /fa/products, /store, /store/products/test, /en/store/cart return 308 to canonical localized URLs; unknown locale-like paths and missing products/categories return 404; payment callbacks restore locale from jolfa-locale cookie (307); /api/search invalid lang returns 400; /api/audio rejects non-backend hosts (400); /api/revalidate without configured secret returns 503 per contract.
  - Existing test files were preserved (not run; no new tests created per policy).
- T22 completed: final delivery report provided in Persian.

## Final implementation notes

- Theme mapping conflict resolved per brief priority: the detailed mapping in `contracts/design-system.md` (including derived alpha/disabled/scrim tokens) is implemented as the normative baseline. `spec.md` and the constitution retain historical "pending" wording; this plan records the implementation resolution.
- The local `.env.local` still contains legacy backend/referrer URLs from the previous brand. Canonical URL resolution rejects the legacy domain and falls back to `https://jolfa-coffee.com`; production deployment must set Jolfa backend and site URLs as documented in README. `.env.local` was not modified.
- Existing tests are retained for reference but reflect pre-transformation contracts; they were not run or expanded, as required by the phase policy.
- Unresolved external dependencies: official currency metadata, approved About translations and domestic-only wording, contact/legal/map/address inputs, backend Jolfa SEO fields (meta_tag/json_ld/site-schema), backend localization gaps, and final blog slug/language policy.
