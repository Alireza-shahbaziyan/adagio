# Data Model: Jolfa Coffee Storefront

**Feature**: `specs/001-jolfa-coffee-storefront/spec.md` | **Branch**: `jolfa-coffee` | **Date**: 2026-12-22

This data model defines the frontend-owned entities and the backend-contract entity shapes used by the implementation plan. Backend shapes mirror `docs/backend.yaml`; backend responses are normalized once at the module boundary per existing architecture convention (`lib/addresses.ts` `normalizeAddress`/`toId`, `lib/api-client.ts` errors, `lib/blog.ts`). No backend fields may be invented; Collections fields are ignored safely. Field constraints listed here are canonical for implementation tasks and should be cited as `data-model.md <Entity>.<field>` in tasks.

## 1. Frontend-owned entities

### Locale

Represents one supported language/route context.

| Field                | Type / values                   | Constraints                                                                                                                                      |
| -------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Locale.code`        | `"fa" \| "en" \| "ar" \| "ru"`  | Required; exactly four locales; Persian default.                                                                                                 |
| `Locale.direction`   | `"rtl" \| "ltr"`                | `fa`/`ar` → `rtl`; `en`/`ru` → `ltr`; applied to `<html dir>` and localized layout.                                                              |
| `Locale.urlPrefix`   | `"" \| "/en" \| "/ar" \| "/ru"` | `fa` must be unprefixed; other locales always prefixed; canonical product paths are `/products`, `/en/products`, `/ar/products`, `/ru/products`. |
| `Locale.backendLang` | `"fa" \| "en" \| "ar" \| "ru"`  | Query parameter value sent only to endpoints documenting `lang`; never use `Accept-Language` as backend localization.                            |
| `Locale.nativeLabel` | string                          | Native language label in switcher (e.g., فارسی, English, العربية, Русский); localized metadata labels.                                           |
| `Locale.htmlLang`    | string                          | BCP-47 document language (`fa`, `en`, `ar`, `ru`).                                                                                               |
| `Locale.ogLocale`    | string                          | `fa_IR`, `en_US`, `ar_AR`/approved Arabic locale, `ru_RU`; follow existing Open Graph locale convention; UQ-012 approval for final SEO policy.   |

**Validation**: every locale must exist in `Locale` configuration and have a dictionary; unknown locale must not be treated as default indexed content silently—middleware policy isolated pending UQ-011.

### LocalizedRoute

Represents a public page route and its locale variants.

| Field                          | Type / values        | Constraints                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------ | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LocalizedRoute.path`          | path template string | Canonical path without locale prefix (`/`, `/products`, `/products/[slug]`, `/categories`, `/categories/[slug]`, `/blog`, `/blog/[slug]`, `/cart`, `/wishlist`, `/orders`, `/orders/[token]`, `/orders/result`, `/orders/[token]/result`, `/login`, `/login/[phonenumber]`, `/profile`, `/about`, `/contact-me`, `/terms`, `/store/order-guide`). |
| `LocalizedRoute.localizedPath` | function/path        | Prefixes non-`fa` locale; preserves slug and valid query params on locale switch.                                                                                                                                                                                                                                                                 |
| `LocalizedRoute.legacyPaths`   | string[]             | Legacy `/store/...` / old result paths redirected to canonical equivalents; Collections paths removed/not redirected into UI.                                                                                                                                                                                                                     |
| `LocalizedRoute.noIndex`       | boolean              | Private/account/cart/order/login/profile/order-guide? per existing metadata and spec SX-009; cart/wishlist/orders/login/profile/payment result noindex.                                                                                                                                                                                           |

### ThemePreference

| Field                         | Type / values                    | Constraints                                                                                                                                                                                        |
| ----------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ThemePreference.value`       | `"light" \| "dark"`              | Applied to root class/data attribute; persisted under non-sensitive client storage key (e.g., `jolfa-theme` compatible strategy); invalid stored value falls back to system/light default (A-004). |
| `ThemePreference.persistence` | `localStorage` or equivalent     | Optional/graceful failure when storage unavailable; session still switches theme.                                                                                                                  |
| `ThemePreference.default`     | `"system"` fallback to `"light"` | Must not break SSR/initial paint; pre-hydration script avoids wrong-theme flash where feasible.                                                                                                    |

### BrandColorPalette

Approved complete eight-color brand palette (brand constraint). All values must match exactly; no substitutions, no incomplete values.

| Field                             | Value      |
| --------------------------------- | ---------- |
| `BrandColorPalette.navy`          | `#08063A`  |
| `BrandColorPalette.orange`        | `#C44900` |
| `BrandColorPalette.burgundy`      | `#43031F`  |
| `BrandColorPalette.white`         | `#FFFFFF`  |
| `BrandColorPalette.green`         | `#183A37`  |
| `BrandColorPalette.cream`         | `#EFD6AC`  |
| `BrandColorPalette.turquoiseBlue` | `#ABE6DF`  |
| `BrandColorPalette.black`         | `#000000`  |

**Validation**: all 8 entries required; preserved unchanged in both themes; `SemanticColorToken` values must match the recorded mapping in `spec.md` exactly.

### SemanticColorToken

Theme-specific semantic role token; separate Light and Dark definitions; no simple inversion.

| Field                                    | Type / values                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Constraints                                                                                                                                                                                                            |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SemanticColorToken.role`                | `page-background`, `surface`, `surface-elevated`, `text-primary`, `text-secondary`, `border`, `border-subtle`, `action-primary-rest`, `action-primary-hover`, `action-primary-active`, `action-primary-disabled` (surface/text/border), `action-secondary-rest`, `action-secondary-hover`, `action-secondary-active`, `link`, `link-hover`, `link-active`, `link-visited`, `focus-ring` (outer/inner), `feedback-success`, `feedback-warning`, `feedback-error`, `feedback-info`, `scrim` | Required roles for all components/states; hover/active/focus/disabled considered separately.                                                                                                                           |
| `SemanticColorToken.lightValue`          | CSS value from approved mapping                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Must exactly match spec §“Proposed Light/Dark Semantic Color-Token Mapping” recorded values (including proposed derived alpha tokens: border-subtle Navy 14% alpha; disabled Navy 10%/65%/55%; scrim Black 60%).       |
| `SemanticColorToken.darkValue`           | CSS value from approved mapping                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Must exactly match recorded Dark values (e.g., Navy/Black/Burgundy/Cream/Turquoise); no inversion interpretation.                                                                                                      |
| `SemanticColorToken.contrastRequirement` | WCAG 2.1 AA                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Normal text ≥4.5:1; large text/UI components ≥3:1; dual focus ring used where single ring fails; disabled controls exempt but recorded readability ratios retained (5.04:1 L / 5.22:1 D text; 3.52:1 / 3.90:1 border). |

**Validation**: Tokens are derived from the approved palette; any neutral/alpha token must be the recorded derived proposal; no new brand colors. Mapping treated as user-approved/fixed by current planning directive; do not redesign.

### MessageCatalog

Frontend-owned static text dictionary for a locale.

| Field                   | Type / values                   | Constraints                                                                                                                                                                                                      |
| ----------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MessageCatalog.locale` | `Locale.code`                   | One catalog per locale: `fa`, `en`, `ar`, `ru`; complete key parity.                                                                                                                                             |
| `MessageCatalog.key`    | namespaced string keys          | Navigation, buttons, labels, forms, validation, static page content, loading/empty/error states, accessibility labels, metadata static strings; no backend dynamic content duplicated as hardcoded translations. |
| `MessageCatalog.value`  | string / interpolation function | Non-empty for all four locales for frontend-owned static text; no machine-invented brand/marketing content; missing approved marketing content tracked UQ-007/UQ-014.                                            |

### AboutContent

| Field                       | Type / values                                                                                                                                                                                                   | Constraints                                                                                                                  |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `AboutContent.storyFa`      | «جلفا کافی جایی است که عطر قهوه تازه‌دم با حس آرامش یک فضای صمیمی در هم می‌آمیزد. ما تلاش کرده‌ایم قهوه هایمان هم برای لحظات تنهایی با یک فنجان اسپرسو مناسب باشد و هم برای جمع‌های دوستانه و گفتگوهای طولانی.» | MUST equal spec AU-001 approved text exactly (including `قهوه هایمان` and ZWNJ characters as recorded); no edits/paraphrase. |
| `AboutContent.stats`        | dailyCustomers `"120+"`, satisfaction `"97%"`, experience `"5+ years"`                                                                                                                                          | Values must not be altered/fabricated; labels localized; values preserved from approved source.                              |
| `AboutContent.instagramUrl` | `https://www.instagram.com/jolfa_coffee`                                                                                                                                                                        | Official URL; accessible external link with `target="_blank"`/safe `rel`.                                                    |
| `AboutContent.location`     | pending address/coordinates + map provider/fallback                                                                                                                                                             | **Open decision UQ-006**; absent until approved; no fake map/pin/address/coordinates.                                        |
| `AboutContent.translations` | `en`/`ar`/`ru` approved marketing content + fallback policy                                                                                                                                                     | **Open decision UQ-007**; absent until approved; no invented/machine translations.                                           |

### SeoMetadata (frontend-owned metadata shape)

| Field                                                 | Type / values                               | Constraints                                                                                                                                               |
| ----------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SeoMetadata.locale`                                  | Locale                                      | Active locale drives canonical path, `hreflang`, `og:locale`, document lang/dir.                                                                          |
| `SeoMetadata.canonicalUrl`                            | absolute URL                                | Self-referencing canonical for active locale; production origin default `https://jolfa-coffee.com` with existing env precedence; no legacy Adagio domain. |
| `SeoMetadata.alternates`                              | map of `fa`/`en`/`ar`/`ru`/`x-default` URLs | All four supported locales plus `x-default` per A-003; final policy UQ-012; no legacy Adagio URLs.                                                        |
| `SeoMetadata.title`/`description`/`og*`/`twitterCard` | strings/fields                              | Use backend `meta_tag` where present/localized; localized static fallbacks; never fabricate SEO claims/structured data.                                   |
| `SeoMetadata.robots`                                  | `{index, follow}`                           | Backend `is_indexable=false`/inactive/draft/private routes noindex; preserve non-production `X-Robots-Tag: noindex, nofollow`.                            |

### Route/SEO content entities (backend-verified)

- **SitemapItem**: `slug` (required non-empty), `updated_at` (ISO/Gregorian or defensively normalized); **PostSitemapItem** adds `language` (`LanguageEnum`); sitemap entities in scope: `products`, `categories`, `posts`; `collections` excluded from UI/sitemap generation but `collection` revalidation payload accepted for compatibility. Pagination arrays or `{count,next,previous,results}` supported per existing `lib/seo/sitemap.ts` parser and `docs/seo-revalidation.md`.
- **MetaTag**: `title` (≤60), `description` (≤160), `canonical_url`, `is_indexable`, `og_title` (≤95), `og_description` (≤200), `og_image`, `twitter_card` enum; backend-provided only; no fabricated values.

## 2. Backend-contract domain entities (normalized at boundaries)

### Product

| Field                                                  | Type / constraints                                                                                                                                 |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Product.id`                                           | integer (backend); list/detail identifiers                                                                                                         |
| `Product.slug`                                         | string, required; used for localized detail URL `/products/[slug]`; no localized slug field documented (shared slugs per A-006/UQ-011)             |
| `Product.title`                                        | string, localized via `lang`; render verbatim                                                                                                      |
| `Product.short_description`                            | string, localized via `lang`; render verbatim                                                                                                      |
| `Product.description`                                  | string, detail only, localized via `lang`; render verbatim; no invented specifications (UQ-008)                                                    |
| `Product.status`                                       | `draft \| active \| archived` (OpenAPI `ProductStatusEnum`); catalog only active products; non-active/noindex handling                             |
| `Product.published_at` / `created_at` / `updated_at`   | ISO timestamps; normalize defensively via `lib/seo/dates.ts`; render locale-aware dates                                                            |
| `Product.featured`                                     | boolean; documented filter `featured`                                                                                                              |
| `Product.category`                                     | `CategoryMinimal` (id/title/slug etc.); localized category link; category filter uses slug                                                         |
| `Product.images`                                       | `ProductImage[]`; media fields documented                                                                                                          |
| `Product.audio`                                        | opaque object or null; render existing audio teaser when present; no `lang` localization documented                                                |
| `Product.variants`                                     | `ProductVariant[]`; at least one active in-stock variant for availability; out-of-stock sorted last by backend                                     |
| `Product.is_in_wishlist`                               | boolean (detail); preserve existing wishlist auth behavior                                                                                         |
| `Product.meta_tag` / `json_ld` / `breadcrumb_ld`       | backend SEO objects; use where supplied; opaque shapes validated defensively; no fabricated fields; backend content Jolfa-branded dependency D-005 |
| `Product.collections` / `ProductList.collections_list` | present in backend payloads; **ignored** for Collections UI/filters/recommendations/sitemap; must not break parsing/components                     |
| `ProductList` fields                                   | `id`, `title`, `slug`, `short_description`, `featured`, `published_at`, `images`, `variants`, `collections_list`; no `description` in list         |

### ProductVariant

| Field                          | Type / constraints                                                                                                                                             |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ProductVariant.id`            | integer                                                                                                                                                        |
| `ProductVariant.sku`           | string required; used as cart item identifier                                                                                                                  |
| `ProductVariant.size`          | `{name, label, attributes?: [{key,value,sort_order}]}` or null; existing size selector/size guide uses documented variant size/attributes; do not invent specs |
| `ProductVariant.size_name`     | string; UI selection key                                                                                                                                       |
| `ProductVariant.price`         | integer or **null**; computed local-currency value by backend; never null→0; UQ-003 currency display, UQ-004 null-price behavior; never compute from USD       |
| `ProductVariant.compare_price` | integer or null; show only when non-null and > price; no fabricated discount; UQ-003 currency display                                                          |
| `ProductVariant.stock`         | integer; availability rule existing `isVariantInStock`/`findFirstAvailableVariant`; cart quantity constrained by stock as currently implemented                |
| `ProductVariant.is_active`     | boolean; only active variants selectable/available                                                                                                             |

### ProductImage

| Field                     | Type / constraints                                                                                                                                                            |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ProductImage.id`         | integer                                                                                                                                                                       |
| `ProductImage.image`      | URI string (nullable in OpenAPI); use allowed image host configured from backend env; fallback placeholder if absent                                                          |
| `ProductImage.media_kind` | OpenAPI enum `gallery \| size_chart \| fabric_guide \| design`; existing frontend legacy type includes extra values—normalize/align to contract without inventing media types |
| `ProductImage.caption`    | string; display as supplied (no translation contract documented)                                                                                                              |
| `ProductImage.alt_text`   | string; meaningful alt from backend or approved fallback; accessibility                                                                                                       |
| `ProductImage.is_primary` | boolean; sort primary first for gallery/product card                                                                                                                          |

### Category

| Field                                             | Type / constraints                                                                                                                                            |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Category.id`                                     | integer                                                                                                                                                       |
| `Category.title`                                  | string localized via `lang`; render verbatim                                                                                                                  |
| `Category.slug`                                   | string; category detail URL `/categories/[slug]` (shared slug assumption)                                                                                     |
| `Category.parent`                                 | Category reference/id; `parent_detail` in detail response; hierarchy display only per contract                                                                |
| `Category.short_description` / `description`      | localized backend strings; render verbatim; no invented copy                                                                                                  |
| `Category.image` / `Category.image_dark`          | nullable URIs; select theme-appropriate asset for current theme with fallback when missing; Collections media excluded                                        |
| `Category.is_active`                              | boolean; only active categories surfaced                                                                                                                      |
| `Category.children`                               | CategoryList[] in detail; documented hierarchy                                                                                                                |
| `Category.products`                               | ProductList[] nested in detail (not documented as paginated); catalog category products should use `/api/products/?category=slug` paginated documented filter |
| `Category.meta_tag` / `json_ld` / `breadcrumb_ld` | backend SEO objects; use where present; no fabrication                                                                                                        |

### Cart / CartItem

| Field                            | Type / constraints                                                                                             |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `Cart.id` / `Cart.token`         | backend identifiers; guest cart identified by `cart_token` cookie per OpenAPI                                  |
| `Cart.items`                     | CartItem[]                                                                                                     |
| `Cart.total_price`               | integer from backend; display as returned; do not recalculate as authority; currency formatting blocked UQ-003 |
| `CartItem.id`                    | integer                                                                                                        |
| `CartItem.sku` / `CartItem.slug` | strings; mutation key uses sku; link to localized product URL if displayed                                     |
| `CartItem.image`                 | nullable URI; use allowed image host                                                                           |
| `CartItem.quantity`              | integer ≥1 on add; existing quantity update/removal behavior preserved                                         |
| `CartItem.product_title`         | backend localized field where `lang` supported; display verbatim                                               |
| `CartItem.available_stock`       | integer; stock/quantity constraints preserved                                                                  |
| `CartItem.size`                  | string/null per backend; display as supplied                                                                   |
| `CartItem.price`                 | integer from backend; do not hardcode/convert                                                                  |
| `CartItem.compare_price`         | string per backend; preserve numeric meaning in display without changing value; UQ-003/UQ-004                  |

### Order / OrderItem / PaymentGateway

| Field                                                                                       | Type / constraints                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Order.token`                                                                               | required URL identifier for order detail/pay/callback result                                                                                                                           |
| `Order.order_number`                                                                        | string; display as supplied                                                                                                                                                            |
| `Order.status`                                                                              | `pending_payment \| processing \| paid \| cancelled \| expired \| refunded` per OpenAPI; do not add statuses; UI status labels localized static, status values backend-authoritative   |
| `Order.shipping_status`                                                                     | `pending \| processing \| shipped \| delivered \| returned`; preserve display semantics                                                                                                |
| `Order.subtotal_amount` / `shipping_amount` / `discount_amount` / `total_amount`            | integer backend values; preserve calculations/display semantics; currency display UQ-003; no client recalculation as authority                                                         |
| `Order.tracking_code` / `shipping_company` / `customer_note`                                | nullable/string as returned; render verbatim; no `lang` documented                                                                                                                     |
| `Order.expires_at` / `paid_at` / `created_at`                                               | timestamps; format locale-aware without altering values                                                                                                                                |
| `Order.is_payable` / `is_expired`                                                           | booleans backend-authoritative payment gating; preserve                                                                                                                                |
| `Order.address`                                                                             | OrderAddress (`id`, `title`, `recipient_name`, `phone`, `province`, `city`, `postal_code`, `address_line`); province/city maybe id/object normalized at boundary (existing convention) |
| `Order.items`                                                                               | OrderItem[]                                                                                                                                                                            |
| `OrderItem.id`                                                                              | integer                                                                                                                                                                                |
| `OrderItem.title` / `sku` / `image` / `options` / `quantity` / `unit_price` / `total_price` | backend fields; display verbatim/authoritative; no `lang` documented; `options` opaque object                                                                                          |
| `PaymentGateway.id`                                                                         | integer                                                                                                                                                                                |
| `PaymentGateway.title` / `badge` / `description`                                            | backend strings; render verbatim (no `lang` documented)                                                                                                                                |
| `PaymentGateway.is_installment`                                                             | boolean                                                                                                                                                                                |
| `PaymentGateway.min_amount` / `max_amount`                                                  | nullable integers; display/validate against backend values only; no invented limits                                                                                                    |

**State transitions**: No new order/payment states. Order lifecycle and payment callback/status refetch remain existing backend-authoritative flows; localization/theme/route changes must not alter them.

### Auth / Address / User (preserved)

- **User**: `id` integer, `phone` string, `full_name` string, `avatar` string (nullable/empty as returned); display safely; existing profile update payloads preserved.
- **Address**: `id`, `title`, `recipient_name`, `phone`, `province`/`city` (normalize object/id at boundary), `postal_code`, `address_line`; province/city reference data from documented endpoints; no international country field or international address flow.
- **Session/CSRF**: backend cookie-based (`sessionid`, `cart_token`, `csrftoken`), same-origin proxy forwards cookies and `X-CSRFToken`; no credentials stored in browser storage beyond existing phone-number UI convenience (rename with backward compatibility only if needed).
- **Review / Post / Audio / Gallery / FooterBadge**: preserved backend entities per `docs/backend.yaml`:
  - Reviews (`ReviewRead`, etc.) documented with `lang`; no dedicated storefront review UI identified in existing repository; do not add new review UI without approval.
  - Posts (`PostList`/`PostDetail`): `language`, `title`, `slug`, `excerpt`, `content_html`, `featured_image`, `category`, `author`, `meta_tag`, `json_ld`, `breadcrumb_ld`, `related_products` opaque, timestamps; posts list/detail accept `lang`; preserve existing pages/content rendering; blog slug/language policy UQ-011; `related_products` are displayed via ProductCard; remove collection CTA from article template.
  - Audio: `id`, `title`, `artist`, `url`, `cover`; no `lang`; preserve teaser/proxy/verbatim fields.
  - CustomerGallery: `id`, `image`, `customer_name`, `caption`, `score` 1–10, `created_at`; no `lang`; preserve existing display/verbatim fields and static labels localization.
  - FooterBadge: `id`, `title`, `html`, `html_2`, `priority`; endpoint `/core/footer-badges/` requires cookieAuth, no `lang`; no current frontend usage identified; do not invent new public usage; preserve if surfaced after approval (UQ-005/UQ-009).

## 3. Relationships and invariants

- `Locale` 1—\* `MessageCatalog`; every supported locale must resolve all frontend text keys and document attributes.
- `Product` _—1 `Category` (CategoryMinimal); `Product` 1—_ `ProductVariant`, 1—_ `ProductImage`; `Product` 1—0..1 `Audio`; `Product` _—\* Collections fields ignored.
- `Cart` 1—\* `CartItem` (identified by `sku`); cart proxy/backend preserves guest cookie identity and existing mutations.
- `Order` 1—_ `OrderItem`; `Order` 1—1 `OrderAddress`; `Order` _—\* `PaymentGateway` via payment initiation; backend callback redirects to result route; authoritative status fetched via order detail.
- `AboutContent` independent static entity with pending location/translation dependencies.
- `SeoMetadata` derived per localized page from route + locale + backend `meta_tag`/`json_ld`/`breadcrumb_ld`; `SitemapItem`/`PostSitemapItem` feed localized sitemap; no Collections entries.
- All monetary/quantity/stock/status constraints are read from backend fields; frontend does not calculate, convert, or invent prices, currency, stock, or order states.

## 4. Validation rules for future tasks

- Locale dictionaries: key parity, no empty values for required UI keys; no backend dynamic content duplicated; no invented marketing translations.
- Theme tokens: exact approved palette/mapping values; no color inversion; required roles present; focus ring/contrast checks; theme switching preserves RTL/LTR and localized layout.
- Backend requests: only `docs/backend.yaml` endpoints/method/schema/query parameters; `lang` only where documented (products/categories/cart/wishlist/posts/reviews where used); no Collection/torob/bot calls; no new payment/order/international features.
- Prices/amounts: render backend values; no hardcoded currency/prices/conversion; UQ-003/UQ-004 pending decisions block final formatting/null-price purchase behavior.
- Collections: no customer-facing collection routes/links/filters/recommendations/sitemap/UI; collection fields in product payloads ignored without errors.
- SEO: self-canonical local paths, hreflang set per approved policy, localized metadata/OG, no fabricated structured data, no Adagio domains/references, revalidation contract/tests intact.
