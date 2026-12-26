# Jolfa Coffee — Storefront

Multilingual brand website and online storefront for **Jolfa Coffee (جلفا کافی)**, built with Next.js 15 App Router. The repository contains the frontend and Backend-for-Frontend (BFF) layer only; a separate backend owns products, prices, stock, cart, wishlist, accounts, addresses, orders, payments, editorial content, and reviews/moderation.

- Website: https://jolfa-coffee.com
- Instagram: https://www.instagram.com/jolfa_coffee
- Architecture: [ARCHITECTURE.md](./ARCHITECTURE.md) · [ARCHITECTURE.fa.md](./ARCHITECTURE.fa.md)
- Implementation plan and status: [specs/001-jolfa-coffee-storefront/implementation-plan.md](./specs/001-jolfa-coffee-storefront/implementation-plan.md)

## Features

- Four locales: Persian (`fa`, default, unprefixed, RTL), English (`en`, LTR), Arabic (`ar`, RTL), Russian (`ru`, LTR)
- Localized routes such as `/products`, `/en/products`, `/ar/products`, `/ru/products`
- Complete static UI dictionaries per locale (base + home-page dictionaries) with enforced key parity; backend dynamic localization through the documented `lang` query parameter only
- Light and Dark themes using the Dark Premium brand token system, persistent preference and no-flash bootstrap
- Brand-orange accent system built on `#C44900` with derived hover (`#A63E00`), active (`#843200`) and light (`#F08A4F` / `#F7A06C`) variations for light and dark modes; no brown tokens remain
- Arabic uses the same local Persian font stack as Persian across headings, body text, forms, navigation and buttons
- Locale-based prices: Toman using existing Persian formatting for `fa`; backend-provided USD for `en`, `ar` and `ru`
- Redesigned home page: animated hero, trust bar, categories, featured/latest product sections, promo banner, "why choose", journal preview, FAQ with `FAQPage` JSON-LD, and a newsletter section (no backend submission; shows an unavailable notice with Instagram link)
- Catalog, product detail (category link, compare price, attributes table, quick add, reviews, recommendations and recently viewed), categories, localized About Us, editorial journal list/detail, Instagram-only contact, order guide and legal pages
- Product search, category/featured/stock filters, documented ordering and pagination
- Quick add-to-cart from catalog and home product cards (single purchasable variant adds directly; multiple variants open a size dialog; unpriced/out-of-stock variants are disabled)
- Product and blog-post reviews/comments: member-only submission with confirmation, one review per target, 560-character limit, edit/delete, moderation statuses (`pending`/`approved`/`rejected`), approved-only public coverflow carousel, and a member `/reviews` dashboard
- Guest cart (`cart_token` cookie), member-gated wishlist, phone + OTP authentication, saved addresses, order creation, order history, checkout, payment gateway redirect, callback handling and authoritative payment-result status
- Editorial blog listing with featured, latest, weekly and popular sections; post pages render sanitized HTML, related products, media and comments (respecting `allow_comments`)
- Localized SEO metadata, canonical URLs, `hreflang`, `x-default`, Open Graph, Twitter cards, safe product/article/FAQ structured data, sitemap and robots
- Preserved `POST /api/revalidate` webhook contract with server-only Bearer secret and 300-second fallback TTL
- Responsive layout, RTL/LTR logical properties, keyboard focus indicators and reduced-motion support

## Technology

| Area | Choice |
| --- | --- |
| Framework | Next.js 15.5.20 (App Router), React 19, TypeScript strict |
| Styling | Tailwind CSS v4, CSS variables, shadcn/ui on Base UI |
| Server state | TanStack React Query v5 |
| Forms / validation | React Hook Form + Zod |
| UI motion / icons | Motion (home hero), Swiper (reviews carousel), Phosphor Icons, Lucide |
| Audio | `wavesurfer.js` |
| Quality | ESLint, Next.js build, TypeScript, Vitest (40 test files / 187 tests passing) |

No dependency was added for localization or theming.

## Configuration

Copy `.env.exampel` to `.env.local` and configure:

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_BACKEND_BASE_URL` | Yes | Backend API base URL. Also used for image `remotePatterns` and same-origin audio proxy host validation. |
| `NEXT_PUBLIC_FRONTEND_BASE_URL` | Yes | Public URL of this storefront (used by the server-rendered order detail page to call the same-origin BFF). |
| `NEXT_PUBLIC_REFERER` | Yes | Canonical frontend origin sent as `Referer` to the backend; fallback canonical origin. |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical origin override. Takes precedence over `NEXT_PUBLIC_REFERER`. Fallback: `https://jolfa-coffee.com`. |
| `SEO_REVALIDATE_SECRET` | Production | Server-only Bearer secret for `POST /api/revalidate`. Never use a `NEXT_PUBLIC_` prefix. |
| `FRONTEND_PORT` | Optional | Host port published by `docker-compose.yml` (container always listens on 3000; default mapping `3000:3000`). |

## Local development

Node.js 22+ is recommended.

```bash
npm install
npm run dev
```

The dev server runs at http://localhost:3030.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start development server on port 3030 |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | TypeScript check |
| `npm run build` | Production build |
| `npm run start` | Start production server after build |
| `npm run test` | Run the Vitest suite (40 files / 187 tests) |
| `npm run test:watch` | Run Vitest in watch mode |

## Routes

| Route (Persian canonical) | Localized variants | Notes |
| --- | --- | --- |
| `/` | `/en`, `/ar`, `/ru` | Home |
| `/products` | `/en/products`, ... | Catalog |
| `/products/[slug]` | `/{locale}/products/[slug]` | Product detail |
| `/categories`, `/categories/[slug]` | `/{locale}/categories...` | Categories |
| `/blog`, `/blog/[slug]` | `/{locale}/blog...` | Journal list and post |
| `/about` | `/{locale}/about` | About Us (localized copy; only Persian indexable pending translation approval) |
| `/contact-me`, `/order-guide`, `/terms` | `/{locale}/...` | Informational/static pages |
| `/cart`, `/wishlist`, `/profile`, `/login`, `/login/[phonenumber]` | `/{locale}/...` | Preserved account and commerce flows |
| `/reviews` | `/{locale}/...` | Member review dashboard (`noindex`) |
| `/orders`, `/orders/[token]`, `/orders/result`, `/orders/[token]/result` | `/{locale}/...` | Orders, checkout and payment results |

Explicit `/fa/...` URLs redirect to unprefixed canonical URLs. Legacy `/store/...`, `/product/...` links redirect to canonical routes. API routes remain unprefixed under `/api/*`.

## Backend and session requirements

The backend contract is documented in `docs/backend.yaml` and `docs/seo-revalidation.md`. The BFF route handlers forward cookies, all `Set-Cookie` headers, `Referer`, and CSRF token handling (`csrftoken` cookie + `X-CSRFToken`). `lang` is forwarded only for documented cart, wishlist, and review proxy calls; catalog, blog, sitemap, and review fetches pass `lang` only to documented endpoints.

Review endpoints are proxied at `/api/reviews`, `/api/reviews/[id]` and `/api/products/[slug]/reviews`. Public carousels show approved reviews only; authenticated users see their own reviews in any moderation status, and submitting or editing requires membership and explicit confirmation.

Payment callbacks remain unprefixed per the backend contract. Middleware stores the last visited locale in the non-sensitive `jolfa-locale` cookie and redirects unprefixed payment result callbacks to the saved non-default locale when available. Multipart profile/avatar updates on `PATCH /api/auth/me` are parsed with `request.formData()`, rebuilt as a fresh `FormData` preserving field names and file metadata, and forwarded with the backend status, 400 for malformed input, 502 for network failures and 504 for timeouts.

## Pricing, content and known limitations

The backend provides Toman amounts (`price`, `compare_price`, `total_price`) and USD amounts (`price_usd`, `compare_price_usd`). Persian (`fa`) displays the Toman fields using the existing Persian number formatting; English, Arabic and Russian display the backend USD fields formatted as USD via `Intl.NumberFormat`. No Toman-to-USD conversion or exchange rate exists in the frontend. A variant without a usable price in the active locale's currency shows a localized unavailable state and prevents adding that variant to the cart. `compare_price`/`compare_price_usd` is shown struck-through only when greater than the selected price. Cart USD totals sum the backend USD item prices; order endpoints currently expose only Toman amounts, so non-Persian order views show the unavailable state. Home product cards may show a derived display-only price per kilogram in the active currency from the backend variant price and package label; it never affects cart or order totals. Product structured data intentionally emits no `Offer`/price until the structured-data contract is confirmed.

- No verified physical address, map coordinates, phone number, email or contact form is fabricated. Contact is an informational page linking only the official Instagram account.
- The home newsletter form validates the email client-side and shows an unavailable notice linking to Instagram because the backend documents no newsletter endpoint.
- About Us copy is localized in all four dictionaries, but only the Persian page is marked indexable until official translations are approved.
- Legal and order-guide pages contain only conservative, factual localized interface copy; approved legal text is pending.
- Backend fields without `lang` support (order titles, addresses, gateways, audio, gallery, etc.) are displayed verbatim as returned by the backend.
- Reviews are subject to backend moderation; non-approved reviews never enter public carousels, and structured data emits no review/rating markup yet.
- Next.js image `remotePatterns` are built from `NEXT_PUBLIC_BACKEND_BASE_URL`; an additional legacy media host pattern (`http://api.moonshiner.ir/media/**`) remains allow-listed for existing backend media.
- The Vitest suite passes as of this version; keep tests updated when changing behavior.

## Deployment

The Dockerfile creates a standalone production build. `docker-compose.yml` passes public build arguments and the runtime `SEO_REVALIDATE_SECRET`, and maps `${FRONTEND_PORT:-3000}:3000`. Rebuild the image whenever `NEXT_PUBLIC_*` values change. Ensure the backend allows the storefront origin and that media URLs use the configured backend origin; the audio proxy only fetches from `NEXT_PUBLIC_BACKEND_BASE_URL`. Post-deploy, configure the backend webhook to call `POST /api/revalidate` with `SEO_REVALIDATE_SECRET`.
