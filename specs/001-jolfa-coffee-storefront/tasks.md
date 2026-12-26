---
description: "Task list for Jolfa Coffee storefront rebrand"
---

# Tasks: Jolfa Coffee Multilingual International Storefront

**Input**: Design documents from `/specs/001-jolfa-coffee-storefront/`
**Prerequisites**: [`plan.md`](./plan.md), [`spec.md`](./spec.md), [`research.md`](./research.md), [`data-model.md`](./data-model.md), [`contracts/`](./contracts/), [`quickstart.md`](./quickstart.md)

**Tests**: Included because the product brief and plan require testing, regression coverage, and acceptance validation. No new test dependencies; use existing Vitest/jsdom/Testing Library setup.

**Organization**: Tasks are grouped by user story from `spec.md` (US1–US8) after shared setup/foundation. Every task includes exact file paths and requirement/acceptance references. Tasks marked **BLOCKED** require product-owner/backend approval before final behavior/content is implemented; do not invent answers.

**Format**: `[ID] [P?] [Story?] Description with file path and requirement references`

- `[P]` = parallelizable (different files, no incomplete-task dependency)
- `[US#]` = user story phase only
- No `[Story]` in Setup, Foundational, or Polish phases

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add locale, brand, palette, and message scaffolding without new dependencies or application redesign.

- [ ] T001 [P] Create brand constants and approved eight-color palette registry in `lib/brand.ts` using exact values (`#08063A`, `#C44900`, `#43031F`, `#FFFFFF`, `#183A37`, `#EFD6AC`, `#ABE6DF`, `#000000`) and references for recorded semantic tokens, citing `data-model.md BrandColorPalette.navy`, `BrandColorPalette.orange`, `BrandColorPalette.burgundy`, `BrandColorPalette.white`, `BrandColorPalette.green`, `BrandColorPalette.cream`, `BrandColorPalette.turquoiseBlue`, `BrandColorPalette.black`, and `SemanticColorToken.role` (FR-001, BR-011, DS-001, DS-002).
- [ ] T002 [P] Create locale configuration/types/helpers in `lib/i18n/config.ts` for `fa`/`en`/`ar`/`ru` with `direction`, `urlPrefix`, `backendLang`, `nativeLabel`, `htmlLang`, and `ogLocale`, citing `data-model.md Locale.code`, `Locale.direction`, `Locale.urlPrefix`, `Locale.backendLang`, `Locale.nativeLabel`, `Locale.htmlLang`, `Locale.ogLocale` (FR-010, ML-001–ML-003).
- [ ] T003 [P] Create typed dictionary scaffolding in `lib/i18n/types.ts` and `lib/i18n/messages/fa.ts`, `lib/i18n/messages/en.ts`, `lib/i18n/messages/ar.ts`, `lib/i18n/messages/ru.ts` for frontend-owned static UI keys only, citing `data-model.md MessageCatalog.locale`, `MessageCatalog.key`, `MessageCatalog.value`; do not hardcode backend dynamic content or invent approved marketing translations (FR-010, ML-007, ML-008, ML-012).
- [ ] T004 [P] Add locale configuration/message catalog tests in `lib/i18n/config.test.ts` and `lib/i18n/messages.test.ts` verifying all four locales, allowed fields, key parity, and no empty required UI strings per `data-model.md Locale.*` and `MessageCatalog.*` (AC-001, AC-004).
- [ ] T005 [P] Add brand/token fixture tests in `lib/brand.test.ts` asserting exact eight palette values and recorded Light/Dark semantic mapping references from `data-model.md BrandColorPalette.*` and `SemanticColorToken.lightValue`/`darkValue` (AC-005, DS-001–DS-010).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core i18n routing, localized layout, theme tokens/provider, catalog/proxy localization plumbing, route migration, and Collections removal. **No user story work can begin until this phase is complete.**

- [ ] T006 [P] Implement locale path helpers in `lib/i18n/routing.ts` (`localizedPath`, `switchLocalePath`, `stripLocalePrefix`, query preservation), citing `data-model.md LocalizedRoute.path`, `LocalizedRoute.localizedPath`, `LocalizedRoute.legacyPaths`; Persian unprefixed, `en`/`ar`/`ru` prefixed (FR-010, ML-002, ML-009, AC-001).
- [ ] T007 [P] Implement locale runtime helpers in `lib/i18n/server.ts`, `lib/i18n/client.tsx`, and `components/LocaleProvider.tsx` so Server Components and client components read locale/dictionary/direction, citing `data-model.md Locale.code`, `MessageCatalog.locale`, `MessageCatalog.key`; no new dependency (FR-010, ML-008).
- [ ] T008 Implement `middleware.ts` locale rewrite/redirect policy: rewrite unprefixed paths internally to `/fa/...`, redirect explicit `/fa/...` to unprefixed canonical, accept `/en`, `/ar`, `/ru`, keep `/api`, static assets, `sitemap.xml`, `robots.txt`, and `og` excluded; isolate unsupported-prefix policy for UQ-011 confirmation. Cites `data-model.md LocalizedRoute.localizedPath`, `Locale.urlPrefix`, `Locale.direction` (FR-010, ML-002, ML-003, ML-009, AC-001).
- [ ] T009 Create localized root layout `app/[locale]/layout.tsx` with dynamic `<html lang dir>` from locale config, dictionary/provider wiring, pre-hydration theme bootstrap hook, and Jolfa base metadata; remove/replace hardcoded `fa`/`rtl` assumptions in `app/layout.tsx`; cite `data-model.md Locale.htmlLang`, `Locale.direction`, `ThemePreference.default` (FR-010, ML-003, AC-001).
- [ ] T010 [P] Define exact Light/Dark semantic color tokens in `app/globals.css` from the approved palette and recorded mapping (including dual focus ring, feedback states, proposed derived alpha tokens; remove legacy dark-only comment/duplicate `:root,.dark`), citing `data-model.md BrandColorPalette.navy`, `BrandColorPalette.orange`, `BrandColorPalette.burgundy`, `BrandColorPalette.white`, `BrandColorPalette.green`, `BrandColorPalette.cream`, `BrandColorPalette.turquoiseBlue`, `BrandColorPalette.black`, `SemanticColorToken.role`, `SemanticColorToken.lightValue`, `SemanticColorToken.darkValue`, `SemanticColorToken.contrastRequirement` (FR-008, NFR-001, TH-001, TH-005, TH-007, TH-010, DS-001–DS-010, AC-005).
- [ ] T011 [P] Implement theme preference provider/helpers in `lib/theme.tsx` (localStorage persistence, system/light fallback, storage-unavailable graceful behavior) and integrate provider in `lib/providers.tsx`, citing `data-model.md ThemePreference.value`, `ThemePreference.persistence`, `ThemePreference.default` (FR-008, TH-002–TH-004, AC-005).
- [ ] T012 [P] Align domain types with documented backend contract at boundary: update `types/products.d.ts`, `types/cart.d.ts`, `types/checkout.d.ts`, `types/category.d.ts` for nullable `ProductVariant.price`/`compare_price`, documented `ProductImage.media_kind`, `CartItem` documented fields, `Order`/`OrderItem` documented fields, and ignored Collections fields; preserve existing normalization convention and values, citing `data-model.md ProductVariant.price`, `ProductVariant.compare_price`, `ProductImage.media_kind`, `CartItem.available_stock`, `CartItem.compare_price`, `OrderItem.id`, `OrderItem.options` (FR-004, FR-014, PR-006, PR-008).
- [ ] T013 [P] Update `lib/store.ts` for localized catalog fetching: pass `lang` only to documented endpoints, support documented `in_stock` where exposed, remove Collections fetch helpers/params and collection-based recommendations usage, preserve existing cache/revalidate/tags behavior, citing `data-model.md Product.slug`, `Product.status`, `ProductVariant.price`, `ProductVariant.is_active`, `SitemapItem.updated_at` only where applicable; do not invent filters or price conversion (FR-002–FR-005, FR-014, ML-005, ML-006, NFR-004).
- [ ] T014 [P] Forward documented `lang` query from same-origin cart/wishlist BFF proxies to backend in `app/api/cart/route.ts`, `app/api/cart/items/route.ts`, `app/api/cart/items/[sku]/route.ts`, `app/api/wishlist/route.ts`, `app/api/wishlist/items/route.ts`, `app/api/wishlist/items/[slug]/route.ts`, preserving Cookie/Set-Cookie/CSRF/Referer/status semantics, citing `data-model.md Locale.backendLang` and `contracts/backend-integration.md` (FR-006, ML-006, AC-009).
- [ ] T015 [P] Add cart/wishlist proxy regression tests in `app/api/cart/route.test.ts` and `app/api/wishlist/route.test.ts` verifying `lang` forwarding, cookie/CSRF preservation, and unchanged response contract (AC-009, ML-006).
- [ ] T016 Update client cart/wishlist data modules `lib/cart.ts`, `lib/wishlist.ts`, `lib/queryKeys.ts` to pass active locale and include locale in localized query keys where needed while preserving existing mutation/cache invalidation semantics, citing `data-model.md Cart.total_price`, `CartItem.price`, `Wishlist` endpoints contract (FR-006, ML-006, AC-009).
- [ ] T017 [P] Create category-focused showcase at `components/Category/CategoryShowcase.tsx` (from the generic existing showcase without collection-specific behavior/cards) and update `app/store/categories/page.tsx` and `app/store/categories/[slug]/page.tsx` imports temporarily before route migration; no Collections UI (FR-005, FR-018, AC-012).
- [ ] T018 Delete collection customer-facing route/component files `app/store/collections/page.tsx`, `app/store/collections/[slug]/page.tsx`, `components/Collection/CollectionCard.tsx`, `components/Collection/CollectionsShowcase.tsx` and remove their imports from `components/Navbar/navLinks.ts` and `components/Footer.tsx`; preserve backend collection fields as ignored payload data (FR-018, SX-001, AC-012).
- [ ] T019 Update `next.config.ts` legacy redirects/rewrites for Jolfa canonical routes and remove collection redirects/rewrites; derive allowed backend image host from `NEXT_PUBLIC_BACKEND_BASE_URL` instead of legacy Adagio hostnames while retaining existing non-production `X-Robots-Tag` behavior; do not change env variables (FR-001, FR-010, FR-018, SEO-007, AC-001, AC-008, AC-012).
- [ ] T020 Move existing customer-facing pages into the locale tree: `app/page.tsx` → `app/[locale]/page.tsx`; `app/store/page.tsx` → `app/[locale]/products/page.tsx`; `app/store/products/[slug]/page.tsx` → `app/[locale]/products/[slug]/page.tsx`; `app/store/categories/**` → `app/[locale]/categories/**`; `app/blog/**` → `app/[locale]/blog/**`; `app/store/cart/page.tsx` → `app/[locale]/cart/page.tsx`; `app/store/wishlist/page.tsx` → `app/[locale]/wishlist/page.tsx`; `app/store/orders/**` and `app/orders/**` wrappers → unified `app/[locale]/orders/**` preserving `result` compatibility paths; `app/login/**` → `app/[locale]/login/**`; `app/profile/page.tsx` → `app/[locale]/profile/page.tsx`; `app/about/page.tsx` → `app/[locale]/about/page.tsx`; `app/contact-me/page.tsx` → `app/[locale]/contact-me/page.tsx`; `app/terms/page.tsx` → `app/[locale]/terms/page.tsx`; `app/store/order-guide/page.tsx` → `app/[locale]/store/order-guide/page.tsx`; keep `app/api/**`, `app/sitemap.ts`, `app/robots.ts`, `app/og/route.tsx` in place. Cite `data-model.md LocalizedRoute.path`, `LocalizedRoute.noIndex` (FR-010, ML-002, AC-001).
- [ ] T021 [P] Add locale routing/middleware tests in `lib/i18n/routing.test.ts` and `middleware.test.ts` covering unprefixed default, prefixes, redirects, query/slug preservation, and excluded paths (AC-001, ML-002, ML-009).
- [ ] T022 [P] Update `lib/seo/site.ts` Jolfa brand constants and localized path/canonical helpers: Jolfa Coffee/جلفا کافی names, official domain `https://jolfa-coffee.com` production fallback with existing env precedence, official Instagram `https://www.instagram.com/jolfa_coffee`, localized path builders, remove legacy Adagio names/social/legacy `/store` canonical rewrite assumptions; preserve `NEXT_PUBLIC_SITE_URL`/`REFERER`/`FRONTEND_BASE_URL` precedence without env changes (FR-001, FR-011, SEO-001–SEO-003, SEO-009, AC-001, AC-008).

**Checkpoint**: Foundation ready — locale routing/layout, theme tokens/provider, catalog/proxy localization plumbing, route tree, and Collections removal are in place.

---

## Phase 3: User Story 1 - Multilingual product catalog discovery (Priority: P1) 🎯 MVP

**Goal**: Localized home/catalog/category discovery from the backend with documented search/filter/ordering/pagination, correct RTL/LTR and theme-ready responsive UI, no Collections or international-delivery claims.

**Independent Test**: Open `/products`, `/en/products`, `/ar/products`, `/ru/products`; verify active backend products fetch with documented `lang`, documented filters/search/pagination work, Collections UI absent, empty/error states localized, direction correct, and no delivery claims.

### Tests for US1

- [ ] T023 [P] [US1] Add catalog query/cache test `lib/store.test.ts` verifying documented `lang`/filters/ordering/pagination only, no Collections parameters/helpers, and preserved cache/revalidate/tags behavior, citing `data-model.md Product.slug`, `ProductVariant.price`, `ProductVariant.is_active` (FR-002, FR-003, FR-005, ML-005, ML-006, AC-002).
- [ ] T024 [P] [US1] Add component tests `components/StoreFilters.test.tsx`, `components/StorePagination.test.tsx`, `components/ProductCard/ProductCard.test.tsx` (extend existing QuickAdd test) for localized labels, documented filter/query behavior, product card links/availability, and empty/error states (FR-002, FR-003, FR-012, ML-008, AC-002, AC-004, AC-006, AC-010).

### Implementation for US1

- [ ] T025 [P] [US1] Rebrand/localize catalog listing page `app/[locale]/products/page.tsx`: pass locale/`lang` and documented query params, generate localized Jolfa metadata/JSON-LD, remove Collections fetching/props, use semantic theme tokens and responsive layout (FR-001–FR-003, FR-005, FR-010, FR-016, FR-018, ML-005, ML-006, AC-001, AC-002, AC-004, AC-006, AC-010, AC-011, AC-012).
- [ ] T026 [P] [US1] Update `components/StoreView.tsx`, `components/StoreFilters.tsx`, `components/StorePagination.tsx`, `components/StoreProductGrid.tsx` for localized static labels/orderings/search/pagination, locale-aware hrefs preserving query state, documented filters only (search, category, featured, documented ordering/pagination; expose documented `in_stock` only if UI supports it), remove collection filter/props, semantic tokens, RTL/LTR layout, responsive breakpoints (FR-003, FR-010, FR-018, ML-003, ML-004, ML-008, ML-009, RS-001–RS-007, AC-002, AC-004, AC-006, AC-010, AC-012).
- [ ] T027 [P] [US1] Update `components/ProductCard/ProductCard.tsx`, `components/ProductCard/ProductCardDec.tsx`, `components/ProductCard/QuickAddToCart.tsx` for localized static UI, semantic tokens, theme/responsive states, backend price values only, and no Collections; handle null price/purchase UI only per approved UQ-003/UQ-004 (keep documented constraints explicit) citing `data-model.md Product.slug`, `ProductVariant.price`, `ProductVariant.compare_price`, `ProductVariant.stock`, `ProductVariant.is_active` (FR-002, FR-004, FR-006, FR-010, FR-015, PR-001–PR-009, TH-001–TH-010, AC-002, AC-003, AC-004, AC-006, AC-010, AC-012).
- [ ] T028 [P] [US1] Localize/rebrand category pages `app/[locale]/categories/page.tsx`, `app/[locale]/categories/[slug]/page.tsx`, `components/Category/CategoryShowcase.tsx`: pass `lang`, render documented hierarchy/content, use `/products?category=slug` pagination for category products, select `image_dark` in dark theme with fallback, remove Collections/Adagio copy, localized metadata, semantic tokens/responsive, citing `data-model.md Category.id`, `Category.title`, `Category.slug`, `Category.parent`, `Category.short_description`, `Category.description`, `Category.image`, `Category.image_dark`, `Category.is_active`, `Category.children`, `Category.products`, `Category.meta_tag`, `Category.json_ld`, `Category.breadcrumb_ld` (FR-005, FR-018, FR-011, ML-005, ML-006, ML-008, TH-006, AC-001, AC-002, AC-004, AC-006, AC-008, AC-010, AC-012).
- [ ] T029 [P] [US1] Rebrand/localize home page `app/[locale]/page.tsx`: Jolfa coffee brand hero/sections, fetch featured/latest products/categories/posts/gallery with documented `lang` where supported, remove Collections section/imports, legacy Adagio copy/images, `@adagio-style`, and unapproved hardcoded reviews/testimonials/claims (UQ-005/UQ-014), semantic tokens/responsive, truthful domestic-commerce copy without international delivery claims (FR-001, FR-002, FR-010, FR-016, FR-018, ML-005, ML-006, ML-008, TH-001–TH-010, RS-001–RS-007, AC-001, AC-002, AC-004, AC-006, AC-011, AC-012).
- [ ] T030 [P] [US1] Update `components/SearchDialog.tsx` for localized labels/empty/error/loading states, locale-aware query key and documented `lang` request through `lib/store.ts`/`lib/i18n`, locale-aware product link navigation; preserve existing direct-query pattern unless documented technical reason requires a same-origin public route; semantic tokens/accessibility (FR-003, FR-010, FR-012, ML-006, ML-008, AC-002, AC-004, AC-006, AC-010).

**Checkpoint**: US1 catalog MVP is independently functional and testable.

---

## Phase 4: User Story 2 - Product detail, variants, and backend-driven pricing (Priority: P1)

**Goal**: Localized product detail with backend content/media/variants/stock/audio, backend prices displayed without calculation/conversion, non-collection recommendations, and safe handling of open pricing decisions.

**Independent Test**: Open localized product detail; verify localized backend fields, variants/stock, media/audio, backend price/compare values, non-collection recommendations, no collection UI, localized not-found/error states, and no fabricated spec/price values.

### Tests for US2

- [ ] T031 [P] [US2] Add product detail tests `components/ProductPage/ProductDetail.test.tsx` and `app/[locale]/products/[slug]/page.test.tsx` covering localized fetch/metadata, variant selection/stock, backend price/compare rules, ignored Collections fields, non-collection recommendation query, and localized 404/noindex; mark null-price/currency cases blocked UQ-003/UQ-004 instead of inventing behavior, citing `data-model.md Product.title`, `Product.description`, `ProductVariant.price`, `ProductVariant.compare_price`, `ProductVariant.stock`, `ProductVariant.is_active` (FR-004, FR-015, PR-001–PR-009, AC-003, AC-008, AC-012).

### Implementation for US2

- [ ] T032 [US2] Update product detail server page `app/[locale]/products/[slug]/page.tsx`: read locale from params, fetch `getProductBySlug(slug, { lang, fresh: true })`, generate localized Jolfa metadata/noindex 404, replace collection-based recommendations with documented non-collection `/api/products/` query (`lang`, `page`, `page_size`, ordering/featured as documented), keep cache/tags (FR-004, FR-005, FR-010, FR-011, FR-014, FR-018, ML-005, ML-006, SEO-002, SEO-008, AC-003, AC-008, AC-012).
- [ ] T033 [US2] Update `components/ProductPage/ProductDetail.tsx`, `ProductBreadcrumb.tsx`, `ProductActions.tsx`, `ProductSizeSelector.tsx`, `ProductQuantityStepper.tsx`, `ProductAccordion.tsx`, `ProductGallery.tsx`, `ProductMobileBar.tsx`, `Recommended.tsx`, `ProductAudioTeaser.tsx`: localized static UI/errors/toasts, locale-aware category/product links, remove Collections breadcrumbs/primary collection label/collection recommendations, preserve variant/stock/quantity/wishlist behavior, render backend dynamic content verbatim, display backend prices only without hardcoded currency/conversion; mark UQ-003/UQ-004 behavior pending approval, citing `data-model.md Product.id`, `Product.title`, `Product.short_description`, `Product.description`, `Product.slug`, `Product.status`, `Product.published_at`, `Product.featured`, `Product.category`, `Product.images`, `Product.audio`, `Product.variants`, `Product.is_in_wishlist`, `Product.meta_tag`, `Product.json_ld`, `Product.breadcrumb_ld`, `Product.collections`, `ProductList.collections_list`, `ProductImage.id`, `ProductImage.image`, `ProductImage.media_kind`, `ProductImage.caption`, `ProductImage.alt_text`, `ProductImage.is_primary`, `ProductVariant.id`, `ProductVariant.sku`, `ProductVariant.size`, `ProductVariant.size_name`, `ProductVariant.price`, `ProductVariant.compare_price`, `ProductVariant.stock`, `ProductVariant.is_active` (FR-004, FR-006, FR-010, FR-012, FR-015, FR-018, ML-005–ML-008, PR-001–PR-009, AC-003, AC-004, AC-006, AC-010, AC-012).
- [ ] T034 [US2] **BLOCKED (UQ-003, UQ-004)** Create shared price presentation boundary in `lib/price.ts` (and tests `lib/price.test.ts`) that passes through backend amounts without calculation/conversion and isolates currency/label/null-price decisions; implement final formatting/null-price purchase behavior only after explicit approval; do not hardcode Toman or infer currency from locale, citing `data-model.md ProductVariant.price`, `ProductVariant.compare_price`, `Cart.total_price`, `Order.total_amount` (FR-015, PR-001–PR-009, AC-003).

**Checkpoint**: US2 product detail works independently; currency/null-price acceptance remains gated on UQ-003/UQ-004.

---

## Phase 5: User Story 3 - Language switching and complete UI localization (Priority: P1)

**Goal**: Language switcher in main navigation, complete frontend-owned static UI translation for all four locales, RTL/LTR/accessibility across shell and existing surfaces, without translating backend dynamic content.

**Independent Test**: From main pages switch all four languages; verify equivalent URL/slug/query, correct `lang`/`dir`, fully localized frontend-owned navigation/buttons/forms/validation/error/empty/loading/static text, and backend content unchanged/verbatim.

### Tests for US3

- [ ] T035 [P] [US3] Add tests `components/LanguageSwitcher.test.tsx`, `components/Navbar/Navbar.test.tsx`, `components/Footer.test.tsx` for four native language options, route/query/slug preservation, `lang`/`dir`, localized accessible names, and no untranslated frontend strings (FR-010, ML-001–ML-009, AC-001, AC-004, AC-010).

### Implementation for US3

- [ ] T036 [US3] Create `components/LanguageSwitcher.tsx` and integrate in `components/Navbar/NavbarDesktopActions.tsx`, `components/Navbar/NavbarMobileActions.tsx`, `components/Navbar/MobileMenu.tsx` using `lib/i18n/routing.ts`; native labels, accessible names, focus tokens, responsive desktop/mobile (FR-010, ML-001, ML-002, ML-003, ML-009, TH, RS, AC-001, AC-004, AC-006, AC-010).
- [ ] T037 [US3] Localize/rebrand shared shell: `components/Navbar/Navbar.tsx`, `NavbarDesktopActions.tsx`, `NavbarMobileActions.tsx`, `MobileMenu.tsx`, `ProfileMenu.tsx`, `NavAction.tsx`, `Badge.tsx`, `CartNavigation.tsx`, `components/MobileNavBottom/MobileNavBottom.tsx`, `MobileNavLink.tsx`, `components/Footer.tsx`, `components/Hero/Hero.tsx`; use dictionaries, locale-aware links, semantic tokens, RTL/LTR-safe icons/layout, remove Adagio/Collections links/content, add official Jolfa name/Instagram only as approved (FR-001, FR-006, FR-010, FR-018, ML-003, ML-004, ML-008, ML-009, TH, RS, AC-001, AC-004, AC-006, AC-010, AC-012).
- [ ] T038 [P] [US3] Localize auth/profile/address UI and validation: `components/Auth/LoginForm.tsx`, `components/Auth/OtpForm.tsx`, `components/Profile/*`, `components/Addresses/*` (including `checkout.schema.ts` message factories), localize frontend validation/loading/error/empty labels; preserve auth/OTP/session/membership/address logic and schemas; do not localize backend-only dynamic payloads as if contract had `lang` (FR-006, FR-010, FR-012, FR-017, ML-008, AC-004, AC-009, AC-013).
- [ ] T039 [P] [US3] Localize cart/orders/wishlist UI and validation: `components/CartView.tsx`, `components/Orders/CreateOrderModal.tsx`, `OrderCheckout.tsx`, `OrderDetail.tsx`, `OrderStatusBadge.tsx`, `PaymentAction.tsx`, `components/OrderStore/OrderPage.tsx`, `OrdersContent.tsx`, `components/Wishlist/*`, `components/ProductFooter.tsx`; localize static labels/validation/toasts/dates format presentation (no amount/value changes; currency formatting remains gated UQ-003), preserve member-gated flows/business logic, cite `data-model.md Cart.id`, `Cart.token`, `Cart.items`, `Cart.total_price`, `CartItem.id`, `CartItem.sku`, `CartItem.slug`, `CartItem.image`, `CartItem.quantity`, `CartItem.product_title`, `CartItem.available_stock`, `CartItem.size`, `CartItem.price`, `CartItem.compare_price`, `Order.order_number`, `Order.shipping_status`, `Order.subtotal_amount`, `Order.total_amount`, `Order.tracking_code`, `Order.expires_at`, `Order.address`, `Order.items`, `OrderItem.id`, `OrderItem.title`, `OrderItem.unit_price`, `PaymentGateway.id`, `PaymentGateway.title`, `PaymentGateway.is_installment`, `PaymentGateway.min_amount` (FR-006, FR-010, FR-012, FR-016, FR-017, ML-008, ML-010, PR-003, AC-004, AC-009, AC-011, AC-013).
- [ ] T040 [P] [US3] Localize blog/static/error/empty shell components: `components/blog/*`, `components/NewsletterForm.tsx` (remove fake success claim pending UQ-005/UQ-014; localized labels/validation), `app/[locale]/error.tsx`, `app/[locale]/loading.tsx`, `app/[locale]/not-found.tsx`, `components/ProductFooter.tsx`; ensure no Adagio/Collections copy, semantic tokens/accessibility (FR-006, FR-010, FR-012, FR-014, ML-008, AC-004, AC-010, AC-013).
- [ ] T041 [P] [US3] Localize frontend fallback error handling in `lib/api-client.ts` and user-facing fallback messages in `app/api/**` routes via frontend-owned keys where appropriate without altering backend `ErrorResponse.detail` values; preserve error normalization/status/CSRF behavior; document UQ-009 constraints for backend messages/no-`lang` endpoints (FR-012, FR-014, ML-008, AC-004, AC-009).

**Checkpoint**: US3 language switching and complete frontend-owned UI localization are independently testable.

---

## Phase 6: User Story 4 - Light and dark theme with persistent preference (Priority: P2)

**Goal**: Visible theme toggle in main navigation, exact approved Light/Dark semantic tokens applied to all shell/components/pages/states, persistence without flash, theme-aware media, RTL/LTR-safe switching.

**Independent Test**: Toggle theme on multiple pages/locales; verify token values/mapping, contrast, persistence/reload/navigation/locale switch, no flash/wrong-theme default, theme-aware category image, and no RTL/LTR/localized-layout breakage.

### Tests for US4

- [ ] T042 [P] [US4] Add theme tests `components/ThemeToggle.test.tsx`, `lib/theme.test.ts` for toggle accessibility/localized labels, persistence, storage-unavailable fallback, pre-hydration default behavior, and exact token values/no inversion check against `data-model.md ThemePreference.value`, `ThemePreference.persistence`, `ThemePreference.default`, `SemanticColorToken.lightValue`, `SemanticColorToken.darkValue` (FR-008, TH-001–TH-010, AC-005, AC-010).

### Implementation for US4

- [ ] T043 [US4] Create `components/ThemeToggle.tsx` and add it visibly to main navigation (`components/Navbar/NavbarDesktopActions.tsx`, `NavbarMobileActions.tsx`, `MobileMenu.tsx`) with accessible localized label/state, keyboard/focus support, and theme provider integration (FR-008, NFR-001, TH-002, TH-003, TH-004, AC-005, AC-010).
- [ ] T044 [P] [US4] Migrate shell/home/catalog/category components from hardcoded dark-only colors to semantic tokens: `components/Navbar/*`, `components/MobileNavBottom/*`, `components/Footer.tsx`, `components/Hero/*`, `components/Reveal.tsx`, `app/[locale]/page.tsx`, `components/StoreView.tsx`, `components/StoreFilters.tsx`, `components/StorePagination.tsx`, `components/StoreProductGrid.tsx`, `components/ProductCard/*`, `components/Category/*`; preserve exact recorded tokens, both themes/states, RTL/LTR (NFR-001, TH-001, TH-005, TH-007–TH-010, DS, AC-005, AC-010, AC-006).
- [ ] T045 [P] [US4] Migrate product/blog/forms/order/cart/static components to semantic tokens: `components/ProductPage/*`, `components/blog/*`, `components/Auth/*`, `components/Addresses/*`, `components/Orders/*`, `components/Profile/*`, `components/Wishlist/*`, `components/CartView.tsx`, `components/SearchDialog.tsx`, `components/NewsletterForm.tsx`, `components/ui/*`; remove hardcoded dark-only colors while preserving shadcn/Base UI behavior and accessibility/focus states (NFR-001, TH-001, TH-005, TH-007–TH-010, DS, AC-005, AC-010).
- [ ] T046 [P] [US4] Migrate localized page wrappers/boundaries (`app/[locale]/**/page.tsx`, layouts, loading/error/not-found) off hardcoded dark classes/`dir="rtl"`/`lang="fa"` and onto locale/theme tokens; verify dialogs/forms/navigation/product cards/footer work in both themes (FR-008, TH-005, TH-007–TH-009, DS-006, AC-005, AC-010).
- [ ] T047 [US4] Implement theme-aware category media selection in `components/Category/CategoryShowcase.tsx` (and category card rendering): use `image_dark` when dark theme active and `image` fallback when missing/light; no Collections media (NFR-001, TH-006, AC-005).

**Checkpoint**: US4 theme system is independently testable across all locales/directions.

---

## Phase 7: User Story 5 - Responsive experience on every page (Priority: P2)

**Goal**: All retained pages/flows usable at mobile/tablet/desktop/large-desktop across four locales, both directions, both themes without overflow/unreachable controls.

**Independent Test**: Review each primary template at 320–430, 768–1024, 1280–1440, ≥1920 px in all locales/directions/themes; verify navigation/search/language/theme/actions reachable and no horizontal page overflow.

### Implementation for US5

- [ ] T048 [P] [US5] Responsive fixes shell/navigation/footer: `components/Navbar/*`, `components/MobileNavBottom/*`, `components/Footer.tsx`, `components/LanguageSwitcher.tsx`, `components/ThemeToggle.tsx`, `components/Hero/Hero.tsx`, `app/[locale]/layout.tsx`; touch targets, wrapping, long Russian/RTL strings, search/theme/language/cart/account access at all breakpoints (FR-009, RS-001–RS-007, AC-006).
- [ ] T049 [P] [US5] Responsive fixes catalog/product/about/blog pages & components: `app/[locale]/page.tsx`, `app/[locale]/products/**`, `app/[locale]/categories/**`, `app/[locale]/about/page.tsx`, `app/[locale]/blog/**`, `components/Store*`, `components/ProductCard/*`, `components/Category/*`, `components/ProductPage/*`, `components/blog/*`; filters/grids/galleries/variants/tables/map slot/statistics remain usable without overflow at all breakpoints and directions (FR-009, RS-001–RS-007, AC-006).
- [ ] T050 [P] [US5] Responsive fixes transactional/auth/static surfaces: `app/[locale]/cart/page.tsx`, `wishlist/page.tsx`, `orders/**`, `login/**`, `profile/page.tsx`, `contact-me/page.tsx`, `terms/page.tsx`, `store/order-guide/page.tsx`, `components/CartView.tsx`, `components/Orders/*`, `components/Addresses/*`, `components/Auth/*`, `components/Profile/*`, `components/Wishlist/*`, `components/NewsletterForm.tsx`, `components/SearchDialog.tsx`, `components/ui/*`; modals/dialogs/forms/summaries/footer accessible on mobile/tablet/desktop/large desktop and 200% zoom (FR-009, RS-001–RS-007, AC-006).

**Checkpoint**: US5 responsive coverage holds system-wide; combined with quickstart matrix validation.

---

## Phase 8: User Story 6 - About Us trust page (Priority: P2)

**Goal**: Localized About Us with exact approved Persian story, three confirmed statistics, official Instagram link, Jolfa branding, no Adagio content; map and non-Persian translations gated by UQ-006/UQ-007.

**Independent Test**: Open `/about`; verify exact approved Persian quote, 120+ daily customers, 97% satisfaction, 5+ years experience, official Instagram link, no Adagio copy/links, no fake map/coordinates, safe responsive/theme/accessible rendering; approved translations/map render once supplied.

### Tests for US6

- [ ] T051 [P] [US6] Add About tests `app/[locale]/about/page.test.tsx` verifying exact approved quote, statistics, Instagram URL/safe external link/accessibility, localized direction/theme/responsive markers, absence of Adagio content and absence of fake map/location/translations, citing `data-model.md AboutContent.storyFa`, `AboutContent.stats`, `AboutContent.instagramUrl`, `AboutContent.location`, `AboutContent.translations` (FR-007, AU-001–AU-007, AC-007, AC-010).

### Implementation for US6

- [ ] T052 [US6] Rebuild `app/[locale]/about/page.tsx` with Jolfa branding, exact approved Persian story (`AboutContent.storyFa`), localized statistic labels/values (`AboutContent.stats`), official Instagram link (`AboutContent.instagramUrl`), conditional map area only when approved `AboutContent.location`/provider exists with accessible fallback, approved translations only (`AboutContent.translations` fallback policy pending UQ-007), semantic theme tokens/responsive/accessibility; remove all Adagio assets/copy/collections links (FR-007, FR-010, FR-016, AU-001–AU-007, ML-003, ML-008, TH, RS, AC-007, AC-010, AC-011).
- [ ] T053 [US6] Update About structured data in `lib/seo/schema.ts` (`createAboutPageNode`, `createAboutPageNodes`, `createPersonNode` usage) to Jolfa brand/approved data only, remove legacy Adagio address/email/phone/social; do not fabricate organization/contact/location/legal fields pending UQ-006/UQ-014; cite `data-model.md SeoMetadata.canonicalUrl`, `SeoMetadata.alternates`, `SeoMetadata.robots` and `AboutContent.*` (FR-007, FR-011, AU-007, SEO-004, SEO-009, AC-007, AC-008).

**Checkpoint**: US6 About page is independently testable for approved content; map/translations remain explicitly blocked.

---

## Phase 9: User Story 7 - SEO-friendly multilingual pages (Priority: P2)

**Goal**: Localized metadata/canonicals/hreflang/OG/Twitter, Jolfa-branded structured data, localized sitemap/robots excluding Collections/private/inactive, preserved `docs/seo-revalidation.md` contract.

**Independent Test**: Inspect metadata/hreflang/robots/sitemap/JSON-LD for all locales; verify self-canonicals/localized alternates/Jolfa branding/no Collections/private/no Adagio and revalidation contract tests.

### Tests for US7

- [ ] T054 [P] [US7] Add/update SEO tests `lib/seo/metadata.test.ts`, `lib/seo/site.test.ts`, `lib/seo/schema.test.ts`, `lib/seo/sitemap.test.ts`, `app/api/revalidate/route.test.ts` for localized canonical/hreflang/OG, Jolfa domain/no Adagio, structured data safety, sitemap exclusion/localized URLs, and revalidation secret/401/503/tags/all-locale path invalidation/collection-payload compatibility, citing `data-model.md SeoMetadata.canonicalUrl`, `SeoMetadata.alternates`, `SeoMetadata.locale`, `SeoMetadata.robots`, `SitemapItem.slug`, `SitemapItem.updated_at`, `PostSitemapItem.language` (FR-011, NFR-004, NFR-006, SEO-001–SEO-009, AC-008, AC-012).

### Implementation for US7

- [ ] T055 [US7] Update `lib/seo/metadata.ts` for locale-aware metadata: canonical per active locale, hreflang alternates (`fa`, `en`, `ar`, `ru`, `x-default` per A-003/UQ-012), `og:locale`, localized title/description/static fallbacks, robots/noindex; update page `generateMetadata`/`metadata` call sites across `app/[locale]/**` to pass locale/route and Jolfa dictionary strings, citing `data-model.md SeoMetadata.locale`, `SeoMetadata.canonicalUrl`, `SeoMetadata.alternates`, `SeoMetadata.title`, `SeoMetadata.robots` (FR-011, ML-011, SEO-001–SEO-004, SEO-009, AC-001, AC-008).
- [ ] T056 [US7] Update `lib/seo/schema.ts` Jolfa Organization/WebSite/Blog/Product/Article/About/Breadcrumb JSON-LD: remove legacy Adagio address/email/phone/social/blog/Toman assumptions; render backend `meta_tag`/`json_ld`/`breadcrumb_ld` where supplied without fabricating fields; no fabricated price/currency (UQ-003) or missing org/legal data (UQ-014); backend Jolfa SEO content dependency D-005 (FR-011, FR-014, SEO-003, SEO-004, SEO-009, PR-009, AC-008).
- [ ] T057 [US7] Update `lib/seo/sitemap.ts` and `app/sitemap.ts`: localized public URLs and language alternates where supported; exclude Collections/private/inactive/draft/API routes; pass documented posts sitemap `lang`; localize static page URLs; preserve `revalidate = 300`/tags/fallback and UQ-012 post-language policy isolation, citing `data-model.md SitemapItem.slug`, `SitemapItem.updated_at`, `PostSitemapItem.language` (FR-011, NFR-004, NFR-006, SEO-005, SEO-007, AC-008, AC-012).
- [ ] T058 [US7] Update `app/robots.ts` for Jolfa sitemap URL and private path disallows including locale-prefixed variants; preserve non-production `X-Robots-Tag: noindex, nofollow` header behavior in `next.config.ts`; remove Adagio references (FR-011, SEO-007, AC-008).
- [ ] T059 [US7] Update `app/api/revalidate/route.ts` to keep `docs/seo-revalidation.md` contract/security/tags while revalidating canonical Jolfa paths for all four locales (and legacy `/store/...` compatibility paths); accept `collection` payload for compatibility without exposing Collections UI; keep 401/503/400 behavior and 300s fallback; update Jolfa routes not legacy Adagio (FR-011, NFR-004, SEO-006, AC-008, AC-012).
- [ ] T060 [US7] Update `app/og/route.tsx` Jolfa-branded OG image using approved palette/brand, no Adagio text/colors (FR-001, SEO-003, AC-008).

**Checkpoint**: US7 SEO/localization/SEO contract tests pass; backend SEO content/origin remain explicit dependencies.

---

## Phase 10: User Story 8 - Existing non-collection capabilities preserved and localized (Priority: P3)

**Goal**: Preserve and localize existing auth/cart/wishlist/orders/checkout/payment/blog/audio/gallery/footer-badge/static capabilities, remove legacy/Collections leakage, preserve transactional behavior and callbacks without adding international commerce.

**Independent Test**: Exercise all preserved flows across locales/themes/viewports and verify same-origin proxy/cookie/CSRF, membership/cart/payment/order behavior unchanged, localized static UI, dynamic content constraints, no Collections/international checkout, existing tests pass.

### Implementation for US8

- [ ] T061 [US8] Localize/rebrand blog pages `app/[locale]/blog/page.tsx`, `app/[locale]/blog/[slug]/page.tsx`, `app/[locale]/blog/layout.tsx` (and move layout if needed): pass `lang` to documented posts list/detail, render backend post content/author/category/date verbatim as supplied, localize static labels/errors/empty states, remove Adagio/Collections CTA/collection links, localized metadata/schema, semantic tokens/responsive; keep post language/slug policy isolated for UQ-011 (FR-006, FR-010, FR-018, EX-006, ML-005–ML-008, SEO-002, AC-004, AC-006, AC-009, AC-012, AC-013).
- [ ] T062 [P] [US8] Localize/rebrand static/contact/terms/order-guide pages `app/[locale]/contact-me/page.tsx`, `app/[locale]/terms/page.tsx`, `app/[locale]/store/order-guide/page.tsx`: Jolfa framing/static translated labels, replace legacy Adagio contact/legal/shipping copy only with approved Jolfa inputs (UQ-014/UQ-015), no fabricated contact/legal/delivery claims; newsletter `components/NewsletterForm.tsx` must not present fake API-backed success (UQ-005) (FR-001, FR-006, FR-010, FR-012, FR-016, EX-010, ML-008, AC-001, AC-004, AC-009, AC-011, AC-013).
- [ ] T063 [P] [US8] Localize/preserve auth/profile/cart/wishlist/orders page wrappers `app/[locale]/login/page.tsx`, `app/[locale]/login/[phonenumber]/page.tsx`, `app/[locale]/profile/page.tsx`, `app/[locale]/cart/page.tsx`, `app/[locale]/wishlist/page.tsx`, `app/[locale]/orders/**`: locale-aware `dir`/`lang`, localized metadata/noindex for private routes, Jolfa theme/tokens, locale-aware internal links, localized empty/loading/error states; preserve existing auth/session/cart/wishlist member-gated/order/payment/status logic and backend interactions unchanged (FR-006, FR-010, FR-012, FR-016, FR-017, EX-001–EX-004, ML-008, AC-004, AC-009, AC-011, AC-013).
- [ ] T064 [US8] Preserve non-`lang` backend content surfaces and document constraints: customer gallery in `app/[locale]/page.tsx`/`types/gallery.d.ts` (backend fields verbatim, localized static labels), audio teaser `components/ProductPage/ProductAudioTeaser.tsx`/`app/api/audio/route.ts` (preserve proxy/fields verbatim), footer badges `EX-009` (no invented public usage), reviews `EX-005` (no new UI), static labels localized; cite UQ-005/UQ-009 where backend support/localization is absent, and `data-model.md` related entity constraints (FR-006, FR-014, ML-006, ML-007, AC-009, AC-013).
- [ ] T065 [US8] Add/verify preservation regression tests for auth/cart/wishlist/orders/payment/cookie/CSRF/lang forwarding and existing route tests (`app/api/auth/logout/route.test.ts`, `app/api/orders/[token]/cancel/route.test.ts`, `app/api/orders/[token]/pay/route.test.ts`, `app/api/revalidate/route.test.ts`, new `lib/cart.test.ts`/`lib/checkout.test.ts` as needed) proving amounts/statuses/flows unchanged and no new payment/international features; cite `data-model.md Cart.total_price`, `Order.order_number`, `Order.total_amount`, `Order.status`, `Order.shipping_status`, `Order.subtotal_amount`, `Order.tracking_code`, `Order.expires_at`, `Order.address`, `Order.items`, `Order.is_payable`, `Order.is_expired`, `OrderItem.title`, `PaymentGateway.id`, `PaymentGateway.title`, `PaymentGateway.is_installment` (FR-015, FR-016, FR-017, EX-001–EX-004, PR-003, AC-009, AC-011, AC-013).
- [ ] T066 [US8] Confirm member-gated wishlist/cart/checkout current behavior remains unchanged (no guest wishlist or international checkout added), preserving payment callback compatibility paths and authoritative order refetch via `app/[locale]/orders/**` and `app/api/**`; keep UQ-010/UQ-013 policies isolated and documented pending approval, cite `data-model.md Order.token`, `Order.status`, `Order.is_payable`, `Order.is_expired` (FR-016, FR-017, EX-003, EX-004, AC-009, AC-011, AC-013).

**Checkpoint**: All preserved non-collection flows remain functional/localized with no commercial behavior change.

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Final legacy purge, docs alignment, QA matrix, quality gates, and explicit unresolved-decision audit.

- [ ] T067 Remove remaining legacy Adagio/Collections customer-facing references: sweep `app/`, `components/`, `lib/`, `types/`, `utils/` for `Adagio`/`آداجیو`/`adagiostyle`/collection routes/links/recommendations/`کالکشن`, remove/replace legacy assets and contact/domain references in UI/static pages; preserve backward-compatible local storage migration for `lib/auth.ts` if renamed; verify no international delivery claims; cite `data-model.md LocalizedRoute.legacyPaths` and `BrandColorPalette.*` where relevant (FR-001, FR-018, SX-001, AC-001, AC-012).
- [ ] T068 [P] Update project documentation `ARCHITECTURE.md`, `ARCHITECTURE.fa.md`, `README.md` to reflect actual current architecture and Jolfa locale/theme/SEO/route/Collections changes, including corrections to outdated statements identified in `research.md`; do not modify `docs/backend.yaml`, `docs/seo-revalidation.md` contract behavior, or env files (Documentation requirement from `CLAUDE.md`/plan; no conflicting requirements).
- [ ] T069 Run cross-cutting manual/automated QA per `quickstart.md` across 4 locales × 2 themes × 2 directions × 4 viewport classes; verify all AC-001–AC-013, accessibility/contrast/focus, RTL/LTR, responsive, SEO, localization completeness, no Collections/Adagio/international-delivery leakage; record blocked UQ expectations rather than marking unapproved behavior complete (all AC-001–AC-013).
- [ ] T070 Run final quality gates: `npm run test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`; fix regressions without changing business logic; confirm no new dependencies, no env changes, no backend/proxy contract changes beyond documented `lang` forwarding; report results (Constitution compliance, all ACs).
- [ ] T071 **BLOCKED/REVIEW GATE** Audit open decisions UQ-003–UQ-015 and UQ-017 status: confirm no task silently invented currency/null-price/About/map/translations/error/locale/callback content; update spec status/documentation only after explicit product-owner approval; treat recorded UQ-017 mapping as fixed per current directive (FR-014, spec governance; no production feature implementation).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 Setup**: No dependencies; can start immediately.
- **Phase 2 Foundational**: Depends on Phase 1; blocks all user stories.
- **Phase 3 US1 (P1 MVP)**: Depends on Phase 2; can start after Foundational.
- **Phase 4 US2 (P1)**: Depends on Phase 2 and `lib/store.ts`/types foundation; may share locale helpers with US1.
- **Phase 5 US3 (P1)**: Depends on Phase 2; language switcher/shell translation should precede or coordinate with US4 theme shell edits.
- **Phase 6 US4 (P2)**: Depends on Phase 2 tokens/provider/layout; depends on US3 shell localization files for theme toggle integration (sequence after US3 to avoid file conflicts).
- **Phase 7 US5 (P2)**: Depends on Foundation + relevant UI stories; may run alongside later stories if files disjoint.
- **Phase 8 US6 (P2)**: Depends on Foundation, US3 dictionary/shell; map/translations tasks gated by UQ-006/UQ-007.
- **Phase 9 US7 (P2)**: Depends on Foundation, US1/US2/US6 metadata/page files, and US3 dictionaries; backend SEO content/origin dependency D-005/UQ-012.
- **Phase 10 US8 (P3)**: Depends on Foundation and US3 dictionaries/shell; preserves existing feature logic throughout.
- **Phase 11 Polish**: Depends on all selected stories complete.

### User Story Dependencies / Blockers

- **US1**: No dependency on other stories after Foundational; price display portions affected by UQ-003/UQ-004.
- **US2**: No dependency on US1 after Foundational; currency/null-price acceptance blocked by UQ-003/UQ-004.
- **US3**: Depends on Foundation; integrates with all pages but independently testable for switcher/shell translations.
- **US4**: Depends on Foundation + US3 shell files; exact approved token mapping fixed; no redesign.
- **US5**: Cross-cutting; starts after Foundation and runs alongside UI stories; final validation in Polish (tasks T048–T050).
- **US6**: Depends on US3/localized shell; map/translations blocked by UQ-006/UQ-007.
- **US7**: Depends on Foundation + page metadata owners; production SEO acceptance depends on UQ-012/D-005 backend Jolfa SEO content.
- **US8**: Depends on Foundation + US3 dictionaries/UI shared components; UQ-005/UQ-009/UQ-010/UQ-013/UQ-014/UQ-015 constrain feature-specific final behavior.

### Within Each User Story

- Tests (where included) are written before implementation and must fail before implementation passes.
- Foundation/config/types before services/proxies before UI/page integration.
- Each story ends at its checkpoint with independent validation.

### Parallel Opportunities

- Setup tasks T001–T005 are independent `[P]`.
- Foundational `[P]` tasks with distinct files can run together: T006, T007, T010, T011, T012, T013, T014, T015, T017.
- US1: T023/T024 tests can run in parallel; T025–T030 touch distinct files and can run in parallel after Foundation.
- US2: T031 test then T032/T033 implementation; T034 blocked until UQ-003/UQ-004 approval.
- US3: T038/T039/T040/T041 touch distinct feature component groups; T036/T037 shell edits must precede T043.
- US4: T044/T045/T046 token migrations touch distinct component/page groups; T042 tests can run after provider/tokens exist.
- US5: T048/T049/T050 distinct surfaces can run in parallel after relevant feature implementation.
- US8: T062/T063/T064/T065 distinct file groups can run in parallel where noted.

---

## Parallel Example: User Story 1

```text
Task T023: Catalog query/cache tests in lib/store.test.ts
Task T024: Component tests in components/StoreFilters.test.tsx, StorePagination.test.tsx, ProductCard.test.tsx
Task T025: Localize app/[locale]/products/page.tsx
Task T026: Localize components/StoreView.tsx, StoreFilters.tsx, StorePagination.tsx, StoreProductGrid.tsx
Task T027: Update ProductCard components
Task T028: Localize category pages/components
Task T029: Rebrand home page
Task T030: Localize SearchDialog.tsx
```

## Parallel Example: User Story 3

```text
Task T038: Auth/Profile/Address UI localization
Task T039: Cart/Orders/Wishlist UI localization
Task T040: Blog/static/error/empty component localization
Task T041: Frontend fallback error normalization localization
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 Setup.
2. Complete Phase 2 Foundational (blocks all stories).
3. Complete Phase 3 US1 (catalog discovery MVP).
4. Run catalog/query/component tests and quickstart catalog scenarios; deploy/demo after verification.

### Incremental Delivery

1. Setup + Foundational → locale/theme/brand/security foundation ready.
2. US1 Catalog → validate localized catalog/no Collections/theme-ready responsive.
3. US2 Product detail → validate documented content/prices (gated UQ-003/UQ-004).
4. US3 Localization/switcher → validate complete static UI translations/RTL/LTR.
5. US4 Theme → validate exact tokens/toggle/persistence/contrast.
6. US5 Responsive → validate all breakpoints/locales/themes.
7. US6 About → validate approved content/stats/Instagram; map/translations remain gated.
8. US7 SEO → validate metadata/canonical/hreflang/sitemap/robots/revalidation.
9. US8 Existing features → validate preservation/regression/localized flows.
10. Polish → legacy purge, docs, full QA/build gates, unresolved-decision audit.

### Parallel Team Strategy

- Team completes Setup + Foundational together.
- After Foundational: US1 (catalog), US2 (product), US3 (localization/shell) can proceed in parallel with disjoint files; US8 preservation work can begin where files do not overlap.
- US4 theme follows US3 shell edits; US5 responsive follows feature implementation; US6/US7 follow dictionaries/route foundations.

---

## Notes

- `[P]` requires different files and no incomplete dependency; avoid same-file parallel edits (e.g., `components/Navbar/NavbarDesktopActions.tsx` is touched by US3 T037 and US4 T043 sequentially).
- **Open-decision blockers** (do not implement assumptions): UQ-003 currency formatting/structured data; UQ-004 null-price display/purchase; UQ-005 retained features lacking backend support; UQ-006 About map/location/provider; UQ-007 About translations/fallback; UQ-008 product spec/translation fallback; UQ-009 localization gaps/backend errors; UQ-011 unsupported locale/blog policy; UQ-012 SEO origin/alternates/backend SEO; UQ-013 localized callback; UQ-014 brand/contact/legal assets; UQ-015 approved domestic-only messaging. UQ-010 current member-gated behavior preserved pending confirmation. UQ-017 recorded mapping treated as user-approved/fixed per current directive; no redesign.
- No new dependencies, no backend modifications, no env changes, no commits in planning; preserve pre-existing uncommitted changes.
- Update `ARCHITECTURE.md`, `ARCHITECTURE.fa.md`, and `README.md` in Polish per repository guidance.
