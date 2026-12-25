# Jolfa Coffee — Storefront

Multilingual brand website and online storefront for **Jolfa Coffee (جلفا کافی)**, built with Next.js 15 App Router. The repository contains the frontend and Backend-for-Frontend (BFF) layer only; a separate backend owns products, prices, stock, cart, wishlist, accounts, addresses, orders and payments.

- Website: https://jolfa-coffee.com
- Instagram: https://www.instagram.com/jolfa_coffee
- Architecture: [ARCHITECTURE.md](./ARCHITECTURE.md) · [ARCHITECTURE.fa.md](./ARCHITECTURE.fa.md)
- Implementation plan and status: [specs/001-jolfa-coffee-storefront/implementation-plan.md](./specs/001-jolfa-coffee-storefront/implementation-plan.md)

## Features

- Four locales: Persian (`fa`, default, unprefixed, RTL), English (`en`, LTR), Arabic (`ar`, RTL), Russian (`ru`, LTR)
- Localized routes such as `/products`, `/en/products`, `/ar/products`, `/ru/products`
- Persian and English/Arabic/Russian static UI dictionaries; Backend dynamic localization through the documented `lang` query parameter only
- Light and Dark themes using the approved eight-color Jolfa Coffee palette, persistent preference and no-flash bootstrap
- Jolfa Coffee home, catalog, product detail, categories, About Us, journal, contact, order guide and legal pages
- Product search, category/featured/stock filters, documented ordering and pagination
- Guest cart (`cart_token` cookie), member-gated wishlist, phone + OTP authentication, saved addresses, order creation, order history, checkout, payment gateway redirect, callback handling and authoritative payment-result status
- Localized SEO metadata, canonical URLs, `hreflang`, `x-default`, Open Graph, Twitter cards, safe product/article structured data, sitemap and robots
- Preserved `POST /api/revalidate` webhook contract with server-only Bearer secret and 300-second fallback TTL
- Responsive layout, RTL/LTR logical properties, keyboard focus indicators and reduced-motion support

## Technology

| Area | Choice |
| --- | --- |
| Framework | Next.js 15.5.20 (App Router), React 19, TypeScript strict |
| Styling | Tailwind CSS v4, CSS variables, shadcn/ui on Base UI |
| Server state | TanStack React Query v5 |
| Forms / validation | React Hook Form + Zod |
| Icons / motion / audio | Lucide, Motion (dependency retained), `wavesurfer.js` |
| Quality | ESLint, Next.js build, TypeScript |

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
| `npm run test` | Existing Vitest suite (not run as part of the transformation phase; tests reflect pre-transformation contracts and need review) |

## Routes

| Route (Persian canonical) | Localized variants | Notes |
| --- | --- | --- |
| `/` | `/en`, `/ar`, `/ru` | Home |
| `/products` | `/en/products`, ... | Catalog |
| `/products/[slug]` | `/{locale}/products/[slug]` | Product detail |
| `/categories`, `/categories/[slug]` | `/{locale}/categories...` | Categories |
| `/blog`, `/blog/[slug]` | `/{locale}/blog...` | Journal |
| `/about` | `/{locale}/about` | About Us (non-Persian shows Persian original + notice, `noindex`) |
| `/contact-me`, `/order-guide`, `/terms` | `/{locale}/...` | Informational/static pages |
| `/cart`, `/wishlist`, `/profile`, `/login`, `/login/[phonenumber]` | `/{locale}/...` | Preserved account and commerce flows |
| `/orders`, `/orders/[token]`, `/orders/result`, `/orders/[token]/result` | `/{locale}/...` | Orders, checkout and payment results |

Explicit `/fa/...` URLs redirect to unprefixed canonical URLs. Legacy `/store/...`, `/product/...` and `/orders/:token` links redirect to canonical routes. API routes remain unprefixed under `/api/*`.

## Backend and session requirements

The backend contract is documented in `docs/backend.yaml` and `docs/seo-revalidation.md`. The BFF route handlers forward cookies, all `Set-Cookie` headers, `Referer`, and CSRF token handling (`csrftoken` cookie + `X-CSRFToken`). `lang` is forwarded only for documented cart and wishlist proxy calls; catalog and blog server fetches pass `lang` only to documented endpoints.

Payment callbacks remain unprefixed per the backend contract. Middleware stores the last visited locale in the non-sensitive `jolfa-locale` cookie and redirects unprefixed payment result callbacks to the saved non-default locale when available.

## Pricing, content and known limitations

The backend contract does not define currency code, symbol, or scale. Product, cart, order and gateway amounts are rendered as neutral locale-formatted numeric values without a currency label; no exchange-rate or Toman/Rial conversion is performed. A `null` variant price shows a localized unavailable state and prevents adding that variant to the cart. Product structured data intentionally emits no `Offer`/price because a supported currency cannot be established.

- No verified physical address, map coordinates, phone number, email or contact form is fabricated. Contact is an informational page linking only the official Instagram account.
- No newsletter submission exists because the backend documents no newsletter endpoint.
- About Us non-Persian pages show the approved Persian story with a notice; official translations are pending.
- Legal and order-guide pages contain only conservative, factual localized interface copy; approved legal text is pending.
- Backend fields without `lang` support (order titles, addresses, gateways, gallery, audio, etc.) are displayed verbatim as returned by the backend.
- Existing tests in the repository predate the Jolfa Coffee transformation and may assert legacy paths/strings; they were intentionally not expanded or executed in this phase.

## Deployment

The Dockerfile creates a standalone production build. `docker-compose.yml` passes public build arguments and the runtime `SEO_REVALIDATE_SECRET`. Rebuild the image whenever `NEXT_PUBLIC_*` values change. Ensure the backend allows the storefront origin and that media URLs use the configured backend origin; the audio proxy only fetches from `NEXT_PUBLIC_BACKEND_BASE_URL`.
