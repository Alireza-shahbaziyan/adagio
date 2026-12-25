# Contract: Routes, Localization, and SEO

**Feature**: Jolfa Coffee storefront | **Branch**: `jolfa-coffee` | **Date**: 2026-12-22

## 1. Locale contract

| Locale | URL prefix | Direction | Document `lang` | Backend `lang` | Default? |
|---|---|---|---|---|---|
| Persian (`fa`) | none (`/products`) | `rtl` | `fa` | `fa` | Yes |
| English (`en`) | `/en` (`/en/products`) | `ltr` | `en` | `en` | No |
| Arabic (`ar`) | `/ar` (`/ar/products`) | `rtl` | `ar` | `ar` | No |
| Russian (`ru`) | `/ru` (`/ru/products`) | `ltr` | `ru` | `ru` | No |

- Locale is determined by the URL; no automatic `Accept-Language` redirect (spec A-002).
- Every customer-facing page renders `<html lang>` and `<html dir>` matching active locale; layout uses logical CSS properties (`ms/me/ps/pe/start/end`, `dir`-aware icons) so RTL/LTR mirror correctly.
- Language switcher in main navigation (desktop/mobile) preserves current page slug and valid query parameters; no untranslated frontend-owned text on non-Persian pages.
- Persian default unprefixed; explicit `/fa/...` paths redirect to unprefixed canonical URLs. Unsupported locale-prefix policy is configurable in middleware pending UQ-011 (default safe not-found/noindex behavior rather than silently indexing duplicate content).

## 2. Canonical public route map

| Public route (unprefixed canonical) | Source/notes |
|---|---|
| `/` | Home; Jolfa brand, featured/latest products/categories/blog/gallery per documented endpoints; no Collections section |
| `/products` | Paginated active products + documented search/category/featured/in_stock/ordering/page/page_size |
| `/products/[slug]` | Product detail (`lang`, localized content, variants, media, audio, price from backend) |
| `/categories`, `/categories/[slug]` | Localized categories; hierarchy; category products via `/products?category=slug` |
| `/blog`, `/blog/[slug]` | Preserved blog with `lang` requests; no Collections CTA |
| `/cart` | Preserved guest/member cart flow; member-gated continue as currently implemented |
| `/wishlist` | Preserved member-gated wishlist UI/flow (UQ-010 confirmation pending; do not add guest wishlist) |
| `/orders`, `/orders/[token]` | Preserved order list/detail; auth-gated; backend-authoritative |
| `/orders/result`, `/orders/[token]/result` | Payment result compatibility routes; backend callback paths unprefixed; must remain reachable |
| `/login`, `/login/[phonenumber]` | Preserved phone/OTP flow |
| `/profile` | Preserved profile/addresses |
| `/about` | Jolfa About Us approved content/stats/Instagram; map/translations gated UQ-006/UQ-007 |
| `/contact-me`, `/terms` | Preserved static pages; Jolfa framing; approved content/contact/legal gated UQ-014/UQ-015 |
| `/store/order-guide` | Preserved existing order-guide path (retain path or add redirect if canonicalized; no invented shipping claims) |
| `/api/*` | Unprefixed BFF route handlers; never locale-prefixed |
| `/sitemap.xml`, `/robots.txt`, `/og` | Existing SEO endpoints/routes; localized metadata/sitemap behavior below |

**Legacy redirects/rewrites (preserve inbound links safely)**:
- `/store` → `/products`; `/store/products/:slug` → `/products/:slug`; `/store/categories` → `/categories`; `/store/categories/:slug` → `/categories/:slug`; `/store/cart` → `/cart`; `/store/wishlist` → `/wishlist`; `/store/orders*` → `/orders*`; `/store/order-guide` preserved or redirected consistently.
- Locale-prefixed legacy paths should redirect to the corresponding locale canonical path where applicable; no Collections redirects/routes remain in customer-facing navigation/sitemap. `app/store/collections/**` and `components/Collection/**` removed from UI.
- Payment callback unprefixed paths remain functional via default-locale compatibility handling; locale-preserving callback behavior is UQ-013 (do not invent backend redirect changes).

## 3. Metadata and structured data contract

- Each indexable localized page emits:
  - self-referencing `canonical` URL for active locale using production origin default `https://jolfa-coffee.com` (env overrides `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_REFERER`, `NEXT_PUBLIC_FRONTEND_BASE_URL` preserve precedence; no legacy Adagio fallback);
  - `hreflang` alternates for `fa`, `en`, `ar`, `ru` plus `x-default` per A-003 (final policy UQ-012 approval);
  - localized title/description/Open Graph `og:locale`/Twitter metadata; `siteName` Jolfa Coffee / `جلفا کافی`; localized static metadata from dictionary; backend `meta_tag` fields respected where present/localized;
  - `robots` respecting backend `is_indexable`/status/not-found; private routes noindex (`cart`, `wishlist`, `login`, `profile`, `orders`, payment results, API).
- Structured data uses backend `json_ld`/`breadcrumb_ld`/`site-schema` where supplied; frontend Organization/WebSite/About/Breadcrumb/Product/Article JSON-LD must use Jolfa brand identity and approved contact/address/social data only (never legacy Adagio data; pending Jolfa details UQ-014/UQ-006). Never fabricate prices/currencies/ratings/reviews/claims; price/currency structured data gated UQ-003.
- No legacy Adagio metadata/domain (`adagiostyle.ir`, social handles, contact/address, logo/OG image) may remain in transformed output. `app/og/route.tsx` and static fallback metadata updated to Jolfa brand/palette.

## 4. Sitemap and robots contract

- `app/sitemap.ts` (`revalidate = 300`) and `lib/seo/sitemap.ts` preserve 300-second fallback and tag-based cache invalidation from `docs/seo-revalidation.md`.
- Sitemap entries include localized public URLs for active products, active categories, static public pages, published posts; exclude Collections, private/account/cart/wishlist/orders/login/profile/payment result/API routes, inactive/draft/unpublished content.
- Provide language alternates where supported by Next.js MetadataRoute sitemap; posts sitemap uses documented `lang` query per active locale and `PostSitemapItem.language` where relevant; final post locale entry policy UQ-012.
- `app/robots.ts` disallows `/api/`, `/login`, `/profile`, `/cart`, `/wishlist`, `/orders`, and locale-prefixed variants (`/en/login`, etc.), references Jolfa sitemap URL; preserve non-production `X-Robots-Tag: noindex, nofollow` header behavior in `next.config.ts`.

## 5. Revalidation contract (`POST /api/revalidate`)

Preserve `docs/seo-revalidation.md` exactly:
- Server-only `SEO_REVALIDATE_SECRET`; missing/invalid → 401; unconfigured server → 503; JSON errors 400 as existing; no browser exposure or `NEXT_PUBLIC_` prefix.
- Payload schema: `type` required (`product|collection|category|post|all`), optional `slug`, optional `action` (`created|updated|deleted|published|unpublished`).
- Cache tags: any entity `sitemap`; product `products`, `product:<slug>`; collection `collections`, `collection:<slug>` (accepted for compatibility only; no Collections UI); category `categories`, `category:<slug>`; post `posts`, `post:<slug>`; `all` all above.
- Paths: `revalidatePath("/sitemap.xml")`, canonical detail path, legacy `/store/...` detail path (when slug provided), plus localized path variants for all four locales and collection/list pages as applicable so locale caches refresh.
- 300-second time-based fallback for sitemap and content fetches remains; no contract weakening/secret leakage.
- Existing revalidation tests (`app/api/revalidate/route.test.ts`) must be updated to Jolfa locale/brand paths while preserving security/contract assertions.

## 6. Performance/cache notes

- Catalog/blog/category/sitemap fetches keep `next: { revalidate: 300, tags }` (or existing route-specific values) with locale query in URL/cache key; no blanket `cache: "no-store"` on catalog.
- Avoid turning Server Components into client components; add only minimal locale/theme providers needed for interactive controls; keep image/font optimization; preserve existing QueryClient defaults.
- Verify `next build` route output shows static/ISR behavior expected per locale; validate middleware matcher excludes API/static/SEO files.
