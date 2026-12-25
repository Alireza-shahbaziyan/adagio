# Feature Specification: Jolfa Coffee Multilingual International Storefront

**Feature Branch**: `jolfa-coffee`

**Created**: 2026-12-22

**Updated**: 2026-12-22

**Status**: Draft

**Input**: Product brief: "Transform the existing website into Jolfa Coffee (جلفا کافی), a professional, multilingual, responsive international coffee brand storefront supporting Persian, English, Arabic, and Russian locales with backend-driven catalog and pricing, light and dark themes, a localized About Us page with approved content/statistics/Instagram/map, multilingual SEO, and domestic-only online purchasing. Collections are excluded. Existing backend business logic, commerce behavior, and frontend-to-backend communication architecture must be preserved."

**Governing authority**: `.specify/memory/constitution.md` (Jolfa Coffee Constitution v1.1.1) is the highest-level engineering authority. This specification defines user-facing product requirements and verified backend-contract constraints without restating constitution principles unnecessarily. Any conflict with the constitution or `docs/backend.yaml` is recorded as an open decision and blocks implementation.

**Requirement provenance**: Requirements in this document are confirmed by the current product brief, the approved brand color/theme design-system update, and the prior approved Jolfa Coffee specification unless labeled **Assumption**, **Dependency**, or **UQ** (unresolved question). Backend capabilities labeled **[Backend-verified]** come directly from `docs/backend.yaml` and `docs/seo-revalidation.md`; no endpoint, field, or backend behavior beyond those documents is assumed.

## Product Overview and Goals

Jolfa Coffee (جلفا کافی) is an international, multilingual coffee brand website created by transforming the existing Adagio storefront. The frontend remains responsible for presentation, routing, localization of frontend-owned static interface text, theme, responsiveness, and SEO presentation. The existing backend remains the single source of truth for catalog data, dynamic translations, prices, stock, cart, orders, reviews, and other business data. The existing frontend-to-backend communication architecture is preserved.

### Commercial Scope Decision (Confirmed)

For the initial release:

- International visitors can discover the Jolfa Coffee brand and browse the product catalog in the supported languages.
- Online purchasing is limited to the existing domestic market and the current backend-supported purchasing process.
- International checkout, international shipping, international payment methods, and international tax calculations are explicitly out of scope.
- The customer experience MUST NOT advertise or imply international delivery availability.
- International positioning of the brand MUST NOT be interpreted as a requirement to implement international commerce.

### Goals

- **G-001 — Localized discovery**: Let visitors browse the coffee catalog and product details in Persian (`fa`), English (`en`), Arabic (`ar`), or Russian (`ru`), with correct RTL/LTR direction and localized dynamic content from the backend.
- **G-002 — Trustworthy pricing**: Display the exact price information supplied by the backend without hardcoded prices, independent currency conversion, or assuming a pricing/currency model not supported by the backend contract.
- **G-003 — Complete rebrand**: Present a cohesive Jolfa Coffee identity across all public pages, replacing Adagio branding, content, metadata, and navigation while preserving existing non-collection capabilities.
- **G-004 — Inclusive experience**: Deliver a responsive experience across phones, tablets, desktops, and large desktops, with persistent light and dark themes on every retained page and locale.
- **G-005 — Trust and identity**: Provide a localized About Us page with the approved Persian story, confirmed business statistics, official Instagram link, and an interactive business-location map once missing location/provider inputs are supplied.
- **G-006 — Multilingual SEO**: Produce indexable, crawlable, locale-specific pages with canonical URLs, language alternates, localized metadata/structured data, localized sitemap coverage, and cache revalidation consistent with the existing SEO contract.
- **G-007 — Architectural continuity**: Preserve the existing API client, service layer, hooks, same-origin proxy, cookie/CSRF handling, server-side catalog caching, and SEO revalidation patterns. Changes extend these patterns rather than replacing them.
- **G-008 — Catalog focus, no Collections**: Deliver catalog and product-detail experiences while Collections and all collection UI/API usage remain explicitly out of scope.
- **G-009 — Clear domestic-commerce boundary**: Let international visitors browse without creating an international commerce promise; preserve the existing domestic purchasing flow and never introduce or imply international checkout, shipping, payment, or tax behavior.
- **G-010 — Existing feature continuity**: Preserve existing non-collection capabilities (authentication, cart, wishlist, orders, checkout, reviews where surfaced, blog, audio, gallery, footer badges, contact and other static pages) with Jolfa branding, four-locale static UI, theme, and responsive treatment unless explicitly excluded or separately approved for change.
- **G-011 — Cohesive brand color system**: Apply the approved Jolfa Coffee palette through separate Light and Dark semantic color tokens that prioritize contrast, readability, accessibility, and brand consistency across every retained component, locale, and reading direction.

## Clarifications

### Session 2026-12-22

- Q: What is the approved Jolfa Coffee brand color palette? → A: Navy `#08063A`, Orange `#C44900`, Burgundy `#43031F`, White `#FFFFFF`, Green `#183A37`, Cream `#EFD6AC`, Turquoise Blue `#ABE6DF`, and Black `#000000`.
- Q: How should Light and Dark theme colors be defined? → A: Define separate semantic color tokens per theme using the same approved palette, assigning color roles by contrast, readability, accessibility, and brand consistency rather than simple inversion; the final role mapping requires contrast/visual evaluation and remains an open decision (UQ-017). A candidate mapping with measured contrast ratios is recorded in **Proposed Light/Dark Semantic Color-Token Mapping (Pending UQ-017 Approval)**.
- Q: What complete HEX value does the submitted black value `0000` represent? → A: `#000000`; Black is approved and added to the complete eight-color palette (UQ-016 resolved).

## Target Users and Business Requirements

### Target Users

- **International visitors and prospective buyers**: Visitors from international markets who need to discover the Jolfa Coffee brand and browse the catalog in their own language. They are not promised international delivery or international checkout.
- **Persian-speaking domestic customers (default audience)**: Visitors who use the default unprefixed Persian experience and the existing backend-supported domestic purchasing process.
- **English-, Arabic-, and Russian-speaking visitors**: Visitors who browse localized paths and expect localized frontend text, backend-translated catalog content where supplied, and correct reading direction.
- **Existing customers and account holders**: Users of existing non-collection capabilities such as authentication, profile, cart, wishlist, orders, checkout, payment result, and content pages, who must not lose access or see regressions.
- **Search engines and social platforms**: Crawlers that need locale-aware canonical URLs, language alternates, localized metadata, structured data, and a sitemap containing only public, indexable pages.

### Business Requirements

- **BR-001**: The public brand is Jolfa Coffee (جلفا کافی), with official domain `https://jolfa-coffee.com` and official Instagram `https://www.instagram.com/jolfa_coffee`. Legacy Adagio branding, copy, SEO identity, contact details, and legacy brand content MUST NOT appear in the transformed customer-facing experience, except where a retained surface is explicitly blocked pending approved replacement input and is documented as an open decision.
- **BR-002**: Four locales are supported — `fa` (default), `en`, `ar`, `ru` — with the confirmed product URL structure `/products`, `/en/products`, `/ar/products`, and `/ru/products`.
- **BR-003**: The backend is the single source of truth for dynamic content and business values. The frontend MUST NOT invent products, categories, product descriptions, specifications, translations, prices, stock states, or currency conversions.
- **BR-004 (Confirmed commercial scope)**: International visitors can discover the brand and browse the catalog; online purchasing is limited to the existing domestic market and current backend-supported purchasing process; international checkout, shipping, payment methods, and tax calculations are out of scope; the site must not advertise or imply international delivery.
- **BR-005 (Backend-verified scope constraint)**: The backend contract documents only province/city address data and does not document international address, shipping, tax, currency, or cross-border payment support. No international commerce capability is required or authorized for this release.
- **BR-006**: The existing frontend architecture and communication patterns are preserved; no backend changes, new dependencies, environment-variable changes, or implementation work are authorized during this specification phase.
- **BR-007**: Collections are out of scope for the frontend experience even though the backend continues to expose collection endpoints and collection-related fields inside product responses.
- **BR-008**: The About Us page MUST present the approved Persian source content, the three confirmed business statistics, the official Instagram account, and an interactive map showing the business location once valid location/provider inputs are provided. No translations, location, map, or brand claims may be fabricated.
- **BR-009**: Existing non-collection features (authentication, cart, wishlist, orders, checkout, product reviews where surfaced, blog, audio, gallery, footer badges, contact and other existing static pages) MUST be preserved unless explicitly excluded or separately approved for removal/change. They must be evaluated and documented, not removed merely because they are outside the main brand transformation.
- **BR-010**: Existing commercial and transactional behavior — pricing, cart logic, payment methods/conditions, checkout process, order creation/management, invoice data/presentation semantics, and authentication/session behavior — MUST remain unchanged. Product prices displayed by the frontend come from backend responses only.
- **BR-011 (Confirmed brand design system)**: The complete approved brand palette is a brand constraint available in both themes: Navy `#08063A`, Orange `#C44900`, Burgundy `#43031F`, White `#FFFFFF`, Green `#183A37`, Cream `#EFD6AC`, Turquoise Blue `#ABE6DF`, and Black `#000000`. Light and Dark themes MUST define separate semantic color tokens for page backgrounds, surfaces, primary text, secondary text, borders, primary actions, secondary actions, links, and interactive states; colors MUST NOT be simply inverted between themes. Final Light/Dark role mapping requires contrast/visual evaluation and approval; a candidate mapping is documented separately and remains an open decision (UQ-017).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Multilingual product catalog discovery (Priority: P1)

As an international or domestic visitor, I can browse, search, filter, sort, and paginate the Jolfa Coffee catalog in my selected language at a locale-specific URL with the correct reading direction, so I can evaluate products before opening a product page.

**Why this priority**: The catalog is the core of the storefront and the primary entry point for international visitors discovering the brand. It also proves the multilingual URL and RTL/LTR foundation.

**Independent Test**: Open `/products`, `/en/products`, `/ar/products`, and `/ru/products`; verify the active catalog loads only backend-provided active products, the interface and dynamic content use the selected locale, direction is correct, and search/category/ordering/pagination work without any Collections UI or international-delivery claim.

**Acceptance Scenarios**:

1. **Given** a visitor opens `/products`, **When** the catalog loads, **Then** the page is Persian (RTL), frontend interface text is Persian, product/category content is requested in Persian, and the URL has no locale prefix.
2. **Given** a visitor opens `/en/products`, `/ar/products`, or `/ru/products`, **When** the catalog loads, **Then** the page uses the selected locale, English and Russian render LTR while Arabic renders RTL, and dynamic catalog content is requested with the backend's documented language mechanism for that locale.
3. **Given** a visitor applies a search term, category filter, featured filter, stock filter, ordering, or page number, **When** results render, **Then** the locale prefix remains in the URL, query parameters are preserved, and results/pagination reflect the backend response using only documented parameters.
4. **Given** a visitor switches language from a filtered or paginated catalog page, **When** the equivalent localized route is opened, **Then** the same page and valid query parameters are preserved and content/direction update to the selected locale.
5. **Given** the catalog has no matching products or the backend fails, **When** the page resolves, **Then** a localized empty or error state with retry guidance is shown instead of an unhandled error.
6. **Given** an international visitor browses the catalog, **When** any page renders, **Then** no copy, badge, or call to action implies international shipping, international checkout, or international payment availability.

---

### User Story 2 - Product detail, variants, and backend-driven pricing (Priority: P1)

As a visitor, I can open a product to read its localized description, inspect its images and available variants, and see the exact price and compare price supplied by the backend, so I can decide whether to purchase through the existing purchasing process without encountering invented or converted prices.

**Why this priority**: Product detail and pricing are the core discovery/conversion surfaces and the place where backend authority and localization requirements intersect.

**Independent Test**: Open a localized product detail page, verify localized content, media, variants, stock, and price/compare-price values match the backend response for the selected locale, and verify null prices and unavailable variants never display fabricated values.

**Acceptance Scenarios**:

1. **Given** a visitor opens a product at its localized detail URL, **When** the product loads, **Then** the title, short description, description, category, images, variants, stock, and price data come from the backend in the selected locale and the page direction matches the locale.
2. **Given** a product has multiple active variants, **When** the visitor selects a variant, **Then** the displayed price and compare price come from that selected variant's backend values and no client-side currency conversion or hardcoded price is used.
3. **Given** the selected variant's backend `price` is null (e.g., no exchange rate available), **When** the product renders, **Then** no numeric zero or guessed price is shown and the purchase action follows the agreed unavailable-price behavior (UQ-004).
4. **Given** a variant has a compare price, **When** the price is displayed, **Then** the compare price is shown only when present and greater than the current price, without changing the backend amount.
5. **Given** a product has no active/in-stock variant, **When** it is viewed, **Then** availability is clearly communicated and unavailable variants cannot be added to the cart.
6. **Given** the backend returns collection-related fields on the product, **When** the detail page renders, **Then** no collection links/pages are exposed and the page remains functional without Collections.
7. **Given** the backend supplies product media/audio/specification-related fields, **When** the product renders, **Then** only documented fields are shown; missing specification fields are not invented and remain tracked under UQ-008.

---

### User Story 3 - Language switching and complete UI localization (Priority: P1)

As a visitor, I can switch among Persian, English, Arabic, and Russian from the main navigation, and all frontend-owned interface text, validation messages, and states appear in the selected language while backend-owned content is never translated by the frontend.

**Why this priority**: Confirmed multilingual requirements apply to browsing, static UI, forms, validation, and navigation; inconsistent translation breaks trust on international storefronts.

**Independent Test**: From any main public page, switch through all four languages and verify the equivalent URL, `lang`/`dir`, translated navigation/buttons/forms/validation/error/empty states, and backend request locale without any untranslated Persian UI on non-Persian pages.

**Acceptance Scenarios**:

1. **Given** a visitor is on any main public page, **When** they open the language switcher, **Then** all four languages are available with labels in their own language, and choosing one navigates to the equivalent localized URL while preserving the slug and valid query parameters.
2. **Given** the selected locale is `ar` or `fa`, **When** any page renders, **Then** document language/direction are RTL and layout/components mirror correctly; for `en` and `ru`, they are LTR.
3. **Given** a non-Persian locale is active, **When** navigation, buttons, forms, validation, loading, empty, error, or static labels render, **Then** all frontend-owned text is in that locale with no untranslated Persian strings.
4. **Given** dynamic content is returned by the backend, **When** it is rendered, **Then** the frontend displays it as provided for the selected locale and does not machine-translate or invent replacements.
5. **Given** mixed-direction content such as Latin slugs, SKUs, emails, phone numbers, or prices appears inside an RTL page, **When** displayed, **Then** values remain readable and correctly ordered.

---

### User Story 4 - Light and dark theme with persistent preference (Priority: P2)

As a visitor, I can switch between light and dark themes from the main navigation, and my preference persists across pages and locales with consistent styling.

**Why this priority**: Theme support is a confirmed requirement across the entire application and affects readability, brand perception, and visual QA.

**Independent Test**: Toggle the theme from the navbar on multiple pages and locales, reload/navigate/switch locale, and verify the selected theme persists and all page regions use consistent theme styles with readable contrast.

**Acceptance Scenarios**:

1. **Given** any retained page or locale, **When** it renders, **Then** the main navigation contains an accessible light/dark theme control that is usable on desktop and mobile.
2. **Given** the visitor activates the theme control, **When** the theme changes, **Then** the current page updates immediately and all subsequent pages, modals, forms, cards, and states use the same theme consistently.
3. **Given** the visitor reloads the page, navigates, or switches language, **When** the next page renders, **Then** the saved preference is restored where browser storage is available, without reverting to the other theme.
4. **Given** browser storage is unavailable, **When** the visitor toggles the theme, **Then** the current session still switches theme and falls back to the default without errors.
5. **Given** either theme is active, **When** text, controls, and interactive states are reviewed, **Then** contrast is readable and the experience does not depend on legacy dark-only styling.

---

### User Story 5 - Responsive experience on every page (Priority: P2)

As a visitor on any device, I can use every retained page and flow without clipped content, horizontal scrolling, or unreachable controls.

**Why this priority**: Responsiveness is a confirmed requirement for the entire application, not only the homepage, and must hold across four locales and both directions/themes.

**Independent Test**: Review all retained templates at mobile, tablet, desktop, and large-desktop viewport widths across the four locales, both themes, and both directions; verify no overflow and all primary actions remain reachable.

**Acceptance Scenarios**:

1. **Given** a small mobile viewport (320–430 CSS px), **When** any retained template renders, **Then** content stacks cleanly, no horizontal page scrolling occurs, and navigation, language/theme switching, search, and primary actions are reachable.
2. **Given** tablet (768–1024 px), desktop (1280–1440 px), and large-desktop (≥1920 px) viewports, **When** templates render, **Then** grids, filters, galleries, forms, and content use the available space without awkward stretching or hidden controls.
3. **Given** a visitor uses catalog filters/pagination, product gallery/variant selector, About statistics/map, or existing forms/cart/account/order pages on mobile, **When** interacting, **Then** touch targets are usable and content remains readable.
4. **Given** Russian (longer strings) or Arabic/Persian (RTL) content is displayed, **When** the layout renders, **Then** text wrapping, alignment, icons, and directional controls remain correct at every viewport.

---

### User Story 6 - About Us trust page (Priority: P2)

As a visitor, I can learn about Jolfa Coffee through the approved Persian story, business statistics, business location map once location data is provided, and official Instagram account, with approved translations added when available.

**Why this priority**: About Us is a confirmed business requirement with fixed source content and trust signals, and it is partially blocked by missing location/map/translation inputs.

**Independent Test**: Open the Persian About page and verify the exact approved story text, 120+ daily customers, 97% satisfaction, 5+ years experience, and official Instagram link; verify no fabricated map coordinates, location, or translations are shown; verify the map and other locales render once approved inputs are supplied.

**Acceptance Scenarios**:

1. **Given** the Persian About page at `/about`, **When** it renders, **Then** it displays the exact approved Persian story text and the three confirmed statistics: daily customers 120+, customer satisfaction 97%, and business experience 5+ years.
2. **Given** the official Instagram URL `https://www.instagram.com/jolfa_coffee`, **When** the link is rendered, **Then** it opens the official account in a safe external-link pattern and is labeled accessibly.
3. **Given** business location/coordinates and map provider are supplied, **When** the About page renders, **Then** an interactive map showing the business location is displayed with an accessible fallback; while they are not supplied, no map pin, address, or invented location is displayed (UQ-006).
4. **Given** approved English, Arabic, or Russian About translations exist, **When** those locales render, **Then** the approved translations are shown with correct direction; no translated marketing content is invented before approval (UQ-007).
5. **Given** any locale, theme, or viewport, **When** the About page renders, **Then** story, statistics, map area, and Instagram link remain responsive, readable, and directionally correct.
6. **Given** the About page is inspected for branding, **When** it renders, **Then** no Adagio logo, story, contact details, or social links remain.

---

### User Story 7 - SEO-friendly multilingual pages (Priority: P2)

As a search engine or social platform, I can discover and correctly associate every localized public page through canonicals, language alternates, localized metadata, structured data, and sitemap entries.

**Why this priority**: Confirmed requirement for multilingual SEO; incorrect locale SEO would create duplicate content and miss international audiences.

**Independent Test**: Inspect generated metadata, hreflang, robots, sitemap, and structured data for each locale and verify only public/indexable localized URLs are included and backend content changes revalidate across locales.

**Acceptance Scenarios**:

1. **Given** an indexable localized page, **When** metadata renders, **Then** it has a self-referencing canonical URL, language alternates for `fa`, `en`, `ar`, `ru` (and `x-default` per agreed policy), localized title/description/Open Graph data, and an `og:locale` matching the active locale.
2. **Given** the backend supplies `meta_tag` for a product/category/post, **When** metadata is generated, **Then** backend title/description/canonical/OG/social fields are respected and `is_indexable=false` or inactive/draft content is not indexed.
3. **Given** the sitemap is generated, **When** it is requested, **Then** it contains localized public product/category/static/post URLs while excluding Collections, private routes, inactive/draft content, and non-public API paths.
4. **Given** catalog content changes and the backend calls the documented revalidation contract, **When** revalidation runs, **Then** affected tags/paths refresh across locales; when on-demand revalidation is not received, the documented 300-second time-based fallback still applies.
5. **Given** a visitor requests a missing product or category, **When** the page resolves, **Then** an appropriate not-found response is returned in the active locale without fabricating content or emitting misleading indexable metadata.
6. **Given** any public page or metadata is inspected, **When** it renders, **Then** no legacy Adagio domain, title, description, Open Graph value, or structured-data reference remains.

---

### User Story 8 - Existing non-collection capabilities preserved and localized (Priority: P3)

As an existing visitor or customer, I can continue using the site's non-collection capabilities in the active language, theme, and responsive layout without regressions to established backend communication or commercial behavior, and without new international commerce promises.

**Why this priority**: The project transforms an existing website; existing non-collection features and domestic purchasing must keep working, but their retention is not an invitation to add commerce features.

**Independent Test**: Exercise the existing non-collection customer flows (authentication, cart, wishlist, orders/checkout/payment result, profile, product reviews where surfaced, blog, audio, gallery, footer badges, contact/static pages) across locales/themes/viewports and verify behavior matches the existing architecture and backend contract plus localized static UI.

**Acceptance Scenarios**:

1. **Given** existing authentication, cart, wishlist, order, checkout, or profile flows, **When** used after transformation, **Then** existing same-origin proxy, cookie forwarding, CSRF handling, and authoritative backend status behavior remain intact.
2. **Given** a non-Persian locale is active, **When** existing pages render, **Then** frontend-owned text is localized and backend-supported dynamic fields request content with the selected language; fields not supported by the backend contract are not falsely translated.
3. **Given** the backend contract requires authentication for wishlist while existing documentation describes guest wishlist behavior, **When** wishlist behavior is implemented/verified, **Then** the resolved policy (UQ-010) is followed consistently with backend responses.
4. **Given** navigation, footer, homepage, or recommendations still reference Collections, **When** the transformed site renders, **Then** no Collections page, link, showcase, or collection-based filter is exposed.
5. **Given** a visitor attempts to buy from the site, **When** cart/checkout/payment screens render, **Then** only the existing domestic, backend-supported checkout flow is presented; no international address, country, shipping, payment method, tax option, delivery promise, or new pricing logic is introduced.
6. **Given** existing non-collection features are reviewed, **When** scope is documented, **Then** authentication, cart, wishlist, orders, checkout, reviews (where surfaced), blog, audio, gallery, footer badges, and contact/static pages are accounted for; none is removed merely because it is outside the main brand transformation; features without documented backend support follow approved handling rather than fabricated API behavior.

---

### Edge Cases

- **Missing dynamic translation**: Backend returns untranslated/fallback dynamic text for the requested `lang`; the page must remain usable and not invent text. The exact fallback rule is unresolved (UQ-008/UQ-009).
- **Unsupported locale URL**: A URL with an unsupported locale prefix or invalid locale query must not silently create duplicate indexable content; behavior is unresolved (UQ-011).
- **Null price**: Backend returns `price: null` when no exchange rate exists; UI must not show `0`, a blank price, or a converted guess (UQ-004).
- **Currency metadata absent**: Backend price fields expose no currency code/symbol/scale; UI must not assume a currency solely from locale or carry forward legacy Toman formatting without an approved decision (UQ-003).
- **Compare-price anomalies**: `compare_price` is null, equals the current price, or is lower than current price; no discount treatment is shown. Cart item `compare_price` is a string while variant `compare_price` is an integer; display must preserve the numeric meaning.
- **Out-of-stock product/variant**: Product has no active in-stock variant or selected variant stock is zero; availability is clear and purchase action is disabled/blocked consistently.
- **Empty and error states**: Empty catalog/category, invalid page number, backend 4xx/5xx, timeout, or offline state shows localized empty/error/retry UI.
- **Invalid catalog query parameters**: Unknown ordering, invalid page, or unsupported filter values fall back to safe defaults without crashing or breaking locale.
- **Long/mixed-direction content**: Long Russian titles, Arabic/Persian text with Latin SKUs/slugs/emails/numbers, and large prices must wrap and align correctly without layout breakage.
- **Theme bootstrap**: First visit with no stored preference, invalid stored value, storage blocked, or theme toggled before hydration must not leave unreadable content or persistent errors.
- **Locale switch state**: Switching locale on a filtered/paginated page preserves valid query state; switching on a detail page keeps the slug; switching from a language-specific blog post slug follows the agreed policy (UQ-011).
- **Map unavailable or inputs missing**: Map provider blocked, offline, consent declined, or location/coordinates not yet supplied; no fabricated location/pin appears, and an accessible non-map fallback/open-map link can be provided once approved location exists (UQ-006).
- **About translations absent**: Non-Persian About page when approved translations are missing must follow the approved fallback policy and never display invented marketing copy (UQ-007).
- **SEO metadata missing**: Backend `meta_tag` absent or malformed; localized fallback metadata is generated from available localized product/category fields without inventing claims.
- **Collections leakage**: Backend product payload includes collection fields; UI ignores them without errors, and legacy collection URLs do not appear in navigation/sitemap.
- **Payment result locale**: Backend payment callback redirects to an unprefixed result path; non-Persian users must not lose their locale or see an incorrect-language result page (UQ-013).
- **International visitor intent**: An international visitor may want to buy, but no international checkout/shipping/payment/tax option or delivery promise exists; the UI must not imply availability and must keep the existing domestic purchasing process unchanged.
- **Existing static/unbacked features**: Contact page, Newsletter form, footer badges, and similar surfaces may lack documented backend endpoints; they must not present fabricated success/API behavior or legacy Adagio contact details. Approved content/behavior is pending (UQ-005/UQ-014).
- **Legal/contact static pages**: Existing legacy content or forms without documented backend endpoints must not be presented as real API-backed features unless confirmed (UQ-005/UQ-014).

---

## Requirements *(mandatory)*

Requirements are separated into **Functional Requirements** (user-observable behavior and scope) and **Non-Functional Requirements** (cross-cutting quality, technical, and operational constraints). The constitution remains the governing authority for engineering standards; requirements below define product behavior and verified contract constraints without duplicating constitution principles.

### Functional Requirements

- **FR-001 (Confirmed)**: The public experience MUST be fully rebranded from Adagio to Jolfa Coffee (جلفا کافی) across pages, navigation, footer, metadata, structured data, alt/aria labels, static content, and visible copy. Legacy Adagio branding, content, contact details, metadata, domain references, and assets MUST NOT remain in transformed customer-facing views.
- **FR-002 (Confirmed, Backend-verified)**: The system MUST provide a localized product catalog at `/products`, `/en/products`, `/ar/products`, and `/ru/products` that lists only active products returned by the backend and MUST NOT use hardcoded/static product data for the live catalog.
- **FR-003 (Confirmed, Backend-verified)**: Catalog discovery MUST support backend-documented search, category filtering, featured filtering, stock-availability filtering, ordering, and pagination using the backend query parameters, while MUST NOT expose a Collections filter or depend on collection data.
- **FR-004 (Confirmed, Backend-verified)**: Product detail pages MUST present backend-provided localized title, short description, description, category, images/media, variants, variant attributes/sizes, stock, price/compare price, and available audio content without inventing missing fields or specifications. Missing specification fields must remain documented as open decisions (UQ-008).
- **FR-005 (Confirmed, Backend-verified)**: Category browsing MUST present localized category list/detail content, hierarchy (`parent`, `parent_detail`, `children`), descriptions, and light/dark imagery where supplied, and MUST present category products through the paginated catalog using the documented category filter.
- **FR-006 (Confirmed)**: Existing non-collection customer capabilities — authentication/session/profile, cart, wishlist, orders/checkout/payment result, product reviews where surfaced, blog, audio, gallery, footer badges, and contact/static pages — MUST remain functional, receive Jolfa branding, four-locale static UI translation, theme support, and responsive treatment, with no regression to existing API integration patterns, unless explicitly excluded or separately approved for change.
- **FR-007 (Confirmed)**: The About Us page MUST meet the confirmed content, statistics, Instagram, map, and localization requirements in **About Us Requirements**.
- **FR-008 (Confirmed)**: The application MUST provide a light/dark theme system with a theme switch in the main navigation, persistent preference where technically feasible, and consistent behavior across every retained page and locale.
- **FR-009 (Confirmed)**: Every retained public page and component MUST be responsive across mobile, tablet, desktop, and large-desktop viewports, in all four locales, both directions, and both themes.
- **FR-010 (Confirmed)**: The application MUST provide localized routing, language switching, complete static UI translations, correct RTL/LTR direction, and backend-driven dynamic content according to **Multilingual Requirements**.
- **FR-011 (Confirmed)**: The application MUST expose multilingual SEO metadata, canonical URLs, language alternates, localized structured data, robots rules, sitemap coverage, and revalidation behavior according to **SEO Requirements** and the existing `docs/seo-revalidation.md` contract.
- **FR-012 (Confirmed)**: Loading, empty, validation, and error states MUST be localized for the active locale, accessible, and recoverable (retry/back where applicable), without exposing stack traces or fabricated data.
- **FR-013 (Confirmed)**: All user-facing pages MUST meet baseline accessibility expectations: semantic headings/landmarks, keyboard-operable navigation/theme/language controls, visible focus states, localized accessible names, meaningful image alternatives from backend data or static UI translations, and readable contrast in both themes.
- **FR-014 (Confirmed)**: The frontend MUST use only documented backend endpoints, fields, and behavior. It MUST NOT invent endpoints/fields, simulate fake API responses as real data, expose backend secrets, or continue using Collections pages/endpoints/sitemap entries.
- **FR-015 (Confirmed)**: Prices, compare prices, discounts, cart totals, order amounts, and gateway limits MUST be displayed from backend values without hardcoded product prices or independent currency conversion, according to **Pricing and Currency Requirements**.
- **FR-016 (Confirmed commercial scope)**: International visitors MUST be able to discover the brand and browse the catalog; online purchasing MUST be limited to the existing domestic market and current backend-supported purchasing process. The application MUST NOT introduce, advertise, or imply international checkout, international shipping, international payment methods, international tax calculations, or international delivery availability.
- **FR-017 (Confirmed business preservation)**: The frontend transformation MUST NOT change existing product pricing behavior, shopping cart logic, payment methods/conditions, checkout process, order creation/management, invoice data/presentation semantics, or authentication/session behavior. It MUST NOT introduce a new pricing engine, currency conversion logic, order statuses, or transactional rules.
- **FR-018 (Confirmed Collections exclusion)**: Collections are excluded from frontend scope: the frontend MUST NOT provide collection pages, collection navigation, collection filters, collection-based recommendations, collection sitemap entries, or collection-specific customer-facing UI, even when collection endpoints or fields exist in backend responses.
- **FR-019 (Confirmed feature preservation)**: Existing non-collection features MUST be evaluated and documented, and MUST NOT be removed simply because they are not part of the main brand transformation. Features without documented backend support (e.g., contact submission, newsletter subscription, footer badges usage) MUST follow approved handling and MUST NOT present fabricated API behavior.

### Commercial Scope Requirements

- **CS-001 (Confirmed)**: International visitors can browse the localized catalog and brand pages; no authentication or purchase is required for browsing public catalog/about/blog content.
- **CS-002 (Confirmed)**: Online purchasing remains limited to the existing domestic market and the current backend-supported purchasing process, including existing authentication, cart, address (province/city), order, gateway, and payment callback behavior.
- **CS-003 (Confirmed)**: International checkout, international shipping, international payment methods, and international tax calculations are explicitly out of scope. No UI controls, forms, endpoints, or copy may imply these capabilities exist.
- **CS-004 (Confirmed)**: The frontend MUST NOT introduce new payment methods, pricing logic, currency conversion, B2B/wholesale pricing or purchasing workflows, minimum order quantities (MOQ), wholesale account approval workflows, quote management, or changes to existing cart/order/invoice/payment business rules.

### Pricing and Currency Requirements

- **PR-001 (Confirmed)**: The backend is the sole source of truth for product prices, compare prices, cart totals, order totals, discounts, shipping amounts, and payment gateway min/max limits. Product prices MUST NOT be hardcoded in the frontend.
- **PR-002 (Confirmed, Backend-verified)**: Displayed product prices MUST use `ProductVariant.price` and `ProductVariant.compare_price` as returned by the backend; the frontend MUST NOT calculate prices from `base_price_usd`, `compare_price_usd`, exchange rates, or any local conversion logic.
- **PR-003 (Confirmed)**: Displayed cart and order amounts MUST come from backend fields (`Cart.total_price`, `CartItem.price`, `Order.*_amount`, `OrderItem.unit_price`/`total_price`, `Gateway.min_amount`/`max_amount`) without client-side recalculation as authority.
- **PR-004 (Confirmed)**: Each displayed price MUST be accompanied by the correct associated currency for that backend price. The frontend MUST NOT assume a single global currency, MUST NOT hardcode "تومان" (Toman) or any other currency label for all cases, and MUST NOT independently convert currencies.
- **PR-005 (Confirmed, Backend-verified)**: The current OpenAPI contract exposes no currency code, symbol, scale, or exchange-rate field on product, cart, order, or gateway prices, and no currency endpoint. Final currency display behavior is blocked on UQ-003; until resolved, implementation MUST NOT invent a currency label or infer one solely from locale.
- **PR-006 (Confirmed, Backend-verified)**: When a variant's `price` is null (no exchange rate), the UI MUST NOT display zero, a blank price, or a converted estimate; it MUST present a clear unavailable/price-unavailable state and follow the agreed purchase behavior (UQ-004).
- **PR-007 (Confirmed, Backend-verified)**: A compare price MUST be shown as a strikethrough/reference price only when it is non-null and greater than the current price. Null compare prices MUST NOT produce discount badges or fake original prices.
- **PR-008 (Confirmed, Backend-verified)**: The frontend MUST safely handle documented type differences without changing values — including `CartItem.compare_price` being a string while `ProductVariant.compare_price` is a nullable integer — and MUST handle nullable prices consistently.
- **PR-009 (Confirmed)**: Currency formatting must be locale-aware without changing the amount or currency meaning; the number of decimals/scale must follow the currency definition once UQ-003 is resolved. Structured data prices/currencies MUST match the displayed backend values and MUST NOT be fabricated where currency or price is unavailable.

### About Us Requirements

- **AU-001 (Confirmed)**: The Persian About Us page MUST include the following approved source content exactly:

  > «جلفا کافی جایی است که عطر قهوه تازه‌دم با حس آرامش یک فضای صمیمی در هم می‌آمیزد. ما تلاش کرده‌ایم قهوه هایمان هم برای لحظات تنهایی با یک فنجان اسپرسو مناسب باشد و هم برای جمع‌های دوستانه و گفتگوهای طولانی.»

- **AU-002 (Confirmed)**: The About Us page MUST display the three business statistics: daily customers **120+**, customer satisfaction **97%**, and business experience **5+ years**. Statistic labels/units MUST be localized; values must not be altered or fabricated.
- **AU-003 (Confirmed)**: The About Us page MUST include an interactive map showing the business location once the exact business address/coordinates and map provider are supplied. Those inputs are currently pending and MUST remain documented as open decisions; no location, address, coordinates, or pin may be invented.
- **AU-004 (Confirmed)**: The About Us page MUST include a link to the official Instagram account: `https://www.instagram.com/jolfa_coffee`, rendered accessibly and opened safely as an external link.
- **AU-005 (Confirmed)**: The About Us content MUST be available in all four website languages. Only the Persian source content is confirmed today; English, Arabic, and Russian marketing text MUST NOT be invented or machine-generated and requires approved translations (UQ-007).
- **AU-006 (Confirmed)**: The About Us page MUST support RTL/LTR layouts, light/dark themes, responsive breakpoints, accessible map fallback content, and localized metadata/structured data consistent with the rest of the site.
- **AU-007 (Confirmed)**: The About Us page's branding, description, map/location, and structured data MUST be Jolfa Coffee-specific and MUST NOT retain Adagio story, logo, contact details, address, or social links.

### Existing Feature Preservation Requirements

The existing application MUST be evaluated and its non-collection features documented and preserved. Existing backend communication architecture must not be replaced.

- **EX-001 — Authentication and profile (Confirmed)**: Preserve phone + OTP login, session cookies via same-origin proxy, CSRF handling, profile page/update, address management (province/city), and membership gating behavior (`useMembership` fail-closed semantics). Localize frontend-owned UI; backend error/payload content follows UQ-009.
- **EX-002 — Cart (Confirmed)**: Preserve guest/member cart cookie behavior, cart item add/update/delete, quantity rules, backend totals, order creation handoff, and existing cart architecture. Localize frontend static UI only; do not recalculate totals.
- **EX-003 — Wishlist (Confirmed preservation; policy UQ-010)**: Preserve existing wishlist pages/API usage while resolving the guest-vs-authenticated contract mismatch (OpenAPI requires `cookieAuth`; existing architecture describes guest wishlist). Do not invent guest capability beyond backend contract.
- **EX-004 — Orders, checkout, payment (Confirmed)**: Preserve order creation/listing/detail, address update, item quantity management, cancellation, gateway selection, payment redirect/callback handling, payment result pages, and authoritative-refetch behavior. Preserve existing statuses, amounts, invoice data, and presentation semantics. Do not add payment methods, international options, or new order workflows.
- **EX-005 — Product reviews (Confirmed preservation; UI scope open)**: Preserve any existing review functionality and documented backend review endpoints; no dedicated storefront review UI was identified in the current repository review, and no new review feature is authorized without separate approval. If surfaced later, it must follow the documented review contract and localization rules.
- **EX-006 — Blog (Confirmed)**: Preserve blog list/detail pages, localized `lang` requests, metadata, and content rendering. Do not invent translation/fallback or slug policies (UQ-008/UQ-011).
- **EX-007 — Audio (Confirmed)**: Preserve product-detail audio teaser and same-origin audio proxy behavior; audio fields have no documented `lang` localization and must not be falsely translated.
- **EX-008 — Customer gallery (Confirmed)**: Preserve existing homepage customer gallery consumption of the documented gallery endpoint; localize static interface labels, keep backend content verbatim, and rebrand surrounding presentation.
- **EX-009 — Footer badges / other backend content (Confirmed preservation; usage open)**: Preserve existing usage of documented content surfaces (e.g., `/core/footer-badges/`, which requires authentication) without inventing new endpoint calls or unauthorized public exposure; confirm usage/locale handling in UQ-005/UQ-009.
- **EX-010 — Contact, legal, and static pages (Confirmed preservation; content pending)**: Preserve contact, terms, order-guide, About, and other existing static pages; apply Jolfa branding, four-locale static UI, theme, and responsive treatment. Legacy Adagio contact details/content must be replaced only with approved Jolfa content (UQ-014); no backend contact/newsletter endpoint is documented, so forms must not present fabricated API-backed behavior (UQ-005).

### Multilingual Requirements

- **ML-001 (Confirmed)**: Supported locales MUST be Persian (`fa`), English (`en`), Arabic (`ar`), and Russian (`ru`). Persian MUST be the default locale.
- **ML-002 (Confirmed)**: The product catalog URL structure MUST be `/products` (Persian default), `/en/products` (English), `/ar/products` (Arabic), and `/ru/products` (Russian). Persian URLs MUST NOT have a locale prefix.
- **ML-003 (Confirmed)**: Persian and Arabic MUST render RTL layouts; English and Russian MUST render LTR layouts. The document `lang` and `dir` attributes MUST match the active locale on every localized page.
- **ML-004 (Confirmed)**: Directional layout MUST mirror correctly in RTL/LTR: navigation, drawers, forms, breadcrumbs, carousels/galleries, pagination, icons with directional meaning, and alignment. Numeric, contact, SKU, slug, and URL values MUST remain readable in mixed-direction contexts.
- **ML-005 (Confirmed, Backend-verified)**: Dynamic content localization MUST use the backend's documented mechanism: the `lang` query parameter with values `fa`, `en`, `ru`, or `ar`, defaulting to `fa`, and returning HTTP 400 for unsupported values. `Accept-Language` is NOT documented and MUST NOT be treated as the localization mechanism.
- **ML-006 (Confirmed, Backend-verified)**: The frontend MUST request the active locale from every backend endpoint that documents a `lang` parameter (including products list/detail, product reviews/reviews, categories list/detail, collections excluded, cart, wishlist, blog posts list/detail, and posts sitemap) and MUST NOT silently request the default Persian content for non-Persian pages.
- **ML-007 (Confirmed)**: Dynamic content (product names, descriptions, category content, specifications/business content supported by the API, posts, etc.) is translated by the backend. The frontend MUST NOT translate, paraphrase, or fabricate dynamic content, and MUST NOT hardcode frontend translations for content already managed by the backend.
- **ML-008 (Confirmed)**: Frontend-owned content MUST be translated for all four locales, including navigation, buttons, forms, validation messages, labels, placeholders, empty/error/loading messages, theme/language control labels, accessibility labels, and static page metadata. No untranslated frontend text may remain on non-Persian pages.
- **ML-009 (Confirmed)**: A language switcher MUST be available in the main navigation on all pages, breakpoints, and locales, and MUST navigate to the equivalent page in the selected locale, preserving slug and valid query parameters where the target page supports them.
- **ML-010 (Confirmed, Backend-verified)**: Locale-aware number/date formatting MAY adapt presentation to the active locale, but MUST NOT alter numeric values, backend amounts, or currency meaning. Backend Gregorian ISO timestamps MUST be handled as real dates.
- **ML-011 (Confirmed)**: Localized metadata, Open Graph locale, hreflang alternates, and direction-aware presentation MUST be consistent with the active locale on every localized page.
- **ML-012 (Confirmed)**: About Us marketing content in `en`, `ar`, and `ru` MUST use only officially approved translations; no machine-generated or invented marketing text may be published.
- **ML-013 (Assumption)**: The confirmed locale-prefix convention is assumed to extend consistently to all public site routes (`fa` unprefixed; `en`, `ar`, `ru` prefixed), with API routes remaining unprefixed (see A-001).

### Non-Functional Requirements

- **NFR-001 — Theming**: The application MUST provide complete Light and Dark themes across all retained pages, components, and states (loading, empty, error, modals, dropdowns), all locales, and both directions. Each theme MUST define separate semantic color tokens (see Brand Palette and Theme Color Token Requirements) using the approved brand palette without simple inversion. The main navigation MUST contain an accessible, visible theme switch; preference MUST persist where technically feasible and degrade gracefully; both themes MUST meet WCAG contrast/accessibility requirements; avoid hardcoded dark-only styling. Theme switching MUST NOT break RTL/LTR layouts or localized content. Where backend media supplies separate light/dark assets (e.g., category `image_dark`), use the active-theme asset and fallback when missing.
- **NFR-002 — Responsive design**: Every retained page and reusable component MUST be responsive across small mobile (320–430 px), tablet (768–1024 px), desktop (1280–1440 px), and large desktop (≥1920 px) without horizontal page overflow or unreachable controls; touch targets, zoom/text scaling up to 200%, long Russian strings, RTL content, and media adaptation MUST remain usable.
- **NFR-003 — Accessibility**: Retained pages MUST provide semantic headings/landmarks, keyboard-operable navigation/language/theme controls, visible focus states, localized accessible names, meaningful image alternatives, accessible map fallback (once map exists), and WCAG 2.1 AA contrast in both themes across locales/directions/viewports.
- **NFR-004 — Performance and caching**: Preserve existing server-side catalog caching and SEO revalidation behavior (`docs/seo-revalidation.md`: secured `POST /api/revalidate`, Bearer server-only `SEO_REVALIDATE_SECRET`, 401/503 behavior, documented payload types/cache tags, 300-second fallback); avoid unnecessary client components, unnecessary client JS, and performance regressions; adapt caching/tags for locales without breaking the contract.
- **NFR-005 — Security and privacy**: Preserve same-origin proxy cookie forwarding, CSRF handling, backend-authoritative authorization/ownership/payment status, server-only secrets (`SEO_REVALIDATE_SECRET` never `NEXT_PUBLIC_`), no payment/session credentials in browser storage, and no exposure of backend bot/Torob/admin endpoints. Payment status must be confirmed by refetching the order, never query parameters.
- **NFR-006 — SEO and discoverability**: Every indexable localized page MUST have a self-referencing canonical URL, `hreflang` alternates for `fa`, `en`, `ar`, `ru` plus agreed `x-default`, locale-appropriate metadata/`og:locale`, and correct backend-provided structured data where available. Sitemap MUST include only public localized active/published pages and exclude Collections/private/inactive/draft/API routes; robots MUST preserve private-path exclusions and non-production `noindex` behavior; never fabricate metadata/structured data; no legacy Adagio SEO references.
- **NFR-007 — Maintainability and architecture continuity**: All work MUST comply with the Jolfa Coffee Constitution: preserve the existing stack, API client/service/hooks/query-key/proxy/caching patterns, strict TypeScript, separation of concerns, maintainable structure, readable localized error/loading states, and minimal focused changes without unnecessary dependencies or rewrites.
- **NFR-008 — Localization quality and direction**: All frontend-owned messages/states MUST be localized and direction-aware; backend-owned dynamic content MUST be displayed as supplied; missing approved translations/fallback policies MUST be handled per documented decisions (UQ-007/UQ-008/UQ-009).
- **NFR-009 — Brand palette and semantic theme tokens**: The complete eight-color approved brand palette is a design-system constraint available in both themes. Light and Dark MUST define separate semantic color tokens for page backgrounds, surfaces, primary text, secondary text, borders, primary actions, secondary actions, links, and interactive states; components MUST work in both themes; roles MUST be assigned by contrast/readability/accessibility/brand consistency rather than inversion; final role mapping requires evaluated contrast/visual consistency approval and remains an open decision (UQ-017). See **Brand Palette and Theme Color Token Requirements** (DS-001–DS-010) and the candidate mapping proposal under **Proposed Light/Dark Semantic Color-Token Mapping (Pending UQ-017 Approval)**.

### Domain Requirement Details

#### Theme Requirements

- **TH-001**: Complete Light and Dark themes across all pages, components, states, locales, and directions using separate semantic color tokens defined from the approved brand palette.
- **TH-002**: Accessible, visible theme control in main navigation, usable on desktop and mobile with localized label/name and clear state; preserved across all locales and breakpoints.
- **TH-003**: Selected theme persists across reloads, navigation, and locale changes where storage is available; session fallback when unavailable.
- **TH-004**: Consistent theme behavior across pages/locales; avoid flash of wrong theme where technically feasible.
- **TH-005**: Maintain WCAG 2.1 AA contrast requirements (4.5:1 for normal text, 3:1 for large text and UI components) for text, controls, focus indicators, validation, and interactive states in both themes; no legacy dark-only hardcoded styling.
- **TH-006**: Backend-supplied light/dark media variants used where available and fallback when missing; Collections media excluded.
- **TH-007**: Light and Dark themes MUST define separate semantic tokens for page backgrounds, surfaces, primary text, secondary text, borders, primary actions, secondary actions, links, and interactive states; themes MUST NOT simply invert colors.
- **TH-008**: Buttons, forms, navigation, product cards, dialogs, modals, dropdowns, and loading/empty/error states MUST work correctly in both themes.
- **TH-009**: Theme switching MUST NOT break RTL/LTR layouts, directional components, or localized content.
- **TH-010**: Both themes MUST draw from the complete approved Jolfa Coffee brand palette (eight colors, including Black `#000000`); colors may serve different semantic roles per theme, but no final mapping may be invented without contrast and visual consistency evaluation and approval (UQ-017). A candidate mapping is documented as a proposal pending approval and MUST NOT be treated as final until UQ-017 is resolved.

#### Brand Palette and Theme Color Token Requirements

**Approved brand palette** (complete eight-color brand constraint; available in both themes):

| Color | HEX | Status |
|---|---|---|
| Navy | `#08063A` | Approved |
| Orange | `#C44900` | Approved |
| Burgundy | `#43031F` | Approved |
| White | `#FFFFFF` | Approved |
| Green | `#183A37` | Approved |
| Cream | `#EFD6AC` | Approved |
| Turquoise Blue | `#ABE6DF` | Approved |
| Black | `#000000` | Approved |

- **DS-001 (Confirmed)**: The complete eight-color palette above is a documented brand constraint. Both Light and Dark themes MUST have access to the same approved palette, though individual colors may have different semantic roles depending on the active theme.
- **DS-002 (Confirmed)**: The approved palette is complete with all eight colors, including Black `#000000`; confirmed via UQ-016 resolution. No incomplete or substituted color values may be used.
- **DS-003 (Confirmed)**: Light and Dark themes MUST define separate semantic color tokens. Do not simply invert colors between themes.
- **DS-004 (Confirmed)**: Semantic tokens MUST cover at least: page backgrounds, surfaces, primary text, secondary text, borders, primary actions, secondary actions, links, and interactive states (hover, active, focus, disabled, selected as applicable).
- **DS-005 (Confirmed)**: Colors MUST be assigned to semantic tokens based on contrast, readability, accessibility, and brand consistency. The exact Light/Dark role mapping MUST be evaluated against contrast and visual consistency before being locked; it MUST NOT be invented without that evaluation and remains open (UQ-017). The candidate mapping in **Proposed Light/Dark Semantic Color-Token Mapping (Pending UQ-017 Approval)** reflects evaluated WCAG 2.1 AA contrast ratios but requires explicit approval before becoming normative.
- **DS-006 (Confirmed)**: Buttons, forms, navigation, product cards, dialogs, and other UI components and states MUST work correctly in both themes.
- **DS-007 (Confirmed)**: Both themes MUST maintain WCAG 2.1 AA contrast requirements (4.5:1 for normal text, 3:1 for large text and UI components) for text, controls, focus indicators, validation, and interactive states.
- **DS-008 (Confirmed)**: Theme switching MUST NOT break RTL/LTR layouts, directional components, or localized content; the visible theme toggle in main navigation remains required across locales and breakpoints.
- **DS-009 (Confirmed)**: Theme tokens and components MUST preserve existing responsive, accessibility, localization, and SEO requirements; no requirement is relaxed by the color-system update.
- **DS-010 (Confirmed)**: Backend-supplied light/dark media variants (e.g., category `image_dark`) continue to be used with fallback when missing; Collections media remains excluded.

#### Proposed Light/Dark Semantic Color-Token Mapping (Pending UQ-017 Approval)

> **Status: CANDIDATE PROPOSAL — NOT APPROVED.** UQ-017 remains unresolved. This mapping is
> presented for product-owner/design review and MUST NOT be implemented or treated as final
> until explicitly approved. It uses only the eight approved brand colors for core tokens;
> every derived alpha/neutral token is marked **PROPOSED — requires approval** and does not
> introduce a new brand hue.

| Semantic token | Light theme color (HEX) | Dark theme color (HEX) | Contrast / accessibility notes (WCAG 2.1 AA) | Reason for assignment |
|---|---|---|---|---|
| `page-background` | Cream `#EFD6AC` | Navy `#08063A` | Light: primary text Navy/Cream 13.56:1, secondary Burgundy/Cream 11.71:1. Dark: primary Cream/Navy 13.56:1, secondary Turquoise/Navy 13.77:1. | Warm cream coffee canvas for Light; deep brand navy canvas for Dark. |
| `surface` (cards, nav, footer, form fields) | White `#FFFFFF` | Black `#000000` | Light text 19.13:1 primary / 16.52:1 secondary; Dark text 14.88:1 primary / 15.12:1 secondary. Surface vs page is 1.41:1 (L) and 1.10:1 (D), below 3:1, so a visible `border` is required. | Clean light surface vs deep black surface; separation comes from borders, not fill-alone. |
| `surface-elevated` (dialogs, menus, popovers) | White `#FFFFFF` with Orange `#C44900` border | Burgundy `#43031F` with Cream `#EFD6AC` border | Light text 19.13:1 / 16.52:1; Orange border 4.88:1 vs White. Dark text Cream/Burgundy 11.71:1 and Turquoise/Burgundy 11.89:1; Burgundy vs Navy 1.16:1 fails 3:1, so Cream border 11.71:1 defines the edge. | Light elevates with a clean surface + brand accent border; Dark elevates with warm burgundy brand layer instead of simple inversion. |
| `text-primary` | Navy `#08063A` | Cream `#EFD6AC` | Light: 13.56:1 on Cream, 19.13:1 on White (AAA). Dark: 13.56:1 on Navy, 14.88:1 on Black, 11.71:1 on Burgundy (AAA). | High-legibility primary typography with brand-tinted neutrals. |
| `text-secondary` | Burgundy `#43031F` | Turquoise `#ABE6DF` | Light: 11.71:1 on Cream, 16.52:1 on White (AAA). Dark: 13.77:1 on Navy, 15.12:1 on Black, 11.89:1 on Burgundy (AAA). | Clear secondary hierarchy while preserving warm (Light) and cool (Dark) brand character. |
| `border` / `divider-strong` (essential boundaries/input borders) | Orange `#C44900` | Cream `#EFD6AC` | Light: Orange/Cream 3.46:1, Orange/White 4.88:1 (passes 3:1 non-text). Dark: Cream/Navy 13.56:1, Cream/Black 14.88:1, Cream/Burgundy 11.71:1 (passes 3:1). | Brand accent border in Light; high-contrast neutral border in Dark. Do not use Orange border on Green panels (2.53:1 fail). |
| `border-subtle` / `divider-subtle` | **PROPOSED — requires approval:** Navy 14% alpha (`rgba(8, 6, 58, 0.14)`), approx. `#DCDCE3` over White / `#CFB99C` over Cream | **PROPOSED — requires approval:** Cream 16% alpha (`rgba(239, 214, 172, 0.16)`), approx. `#26221C` over Black / `#2D274C` over Navy | Approx. 1.3–1.4:1 against surfaces: decorative/low-emphasis only; MUST NOT be used for essential control boundaries or information needed to understand UI. | Approved palette has no low-saturation neutral for subtle separators; derived alpha token avoids heavy Orange/Cream dividers everywhere. |
| `action-primary` at rest (background / text) | Orange `#C44900` / White `#FFFFFF` | Orange `#C44900` / White `#FFFFFF` | White/Orange 4.88:1 (passes AA normal text). Boundary vs backgrounds: Orange/Cream 3.46:1, Orange/Navy 3.92:1, Orange/Black 4.30:1, Orange/Burgundy 3.38:1 (all ≥3:1). | Orange is the consistent brand action anchor in both themes; White is the only normal-text color that passes on Orange. |
| `action-primary` hover (background / text) | Burgundy `#43031F` / White `#FFFFFF` | Cream `#EFD6AC` / Navy `#08063A` | Light: text 16.52:1; boundary Burgundy/Cream 11.71:1. Dark: text 13.56:1; boundary Cream/Navy 13.56:1, vs Black 14.88:1, vs Burgundy 11.71:1. | State roles differ meaningfully by theme: warm burgundy hover in Light vs bright cream hover in Dark (not inversion). |
| `action-primary` active (background / text) | Navy `#08063A` / White `#FFFFFF` | Turquoise `#ABE6DF` / Navy `#08063A` | Light: text 19.13:1; boundary Navy/Cream 13.56:1. Dark: text 13.77:1; boundary Turquoise/Navy 13.77:1, vs Black 15.12:1, vs Burgundy 11.89:1. | Pressed state reinforces deep brand navy (Light) or turquoise highlight (Dark) with strong contrast. |
| `action-primary` disabled (surface / text / border) | **PROPOSED — requires approval:** Navy 10% over White ≈ `#E6E6EB`; text Navy 65% over White ≈ `#5E5D7F`; border Navy 55% over White ≈ `#777693` | **PROPOSED — requires approval:** Cream 12% over Black ≈ `#1D1A15`; text Cream 65% over Black ≈ `#9B8B70`; border Cream 55% over Black ≈ `#83765F` | Text/surface 5.04:1 (L) and 5.22:1 (D) (passes AA normal). Border/surface 3.52:1 (L) and 3.90:1 (D) (passes 3:1 UI). Inactive controls are WCAG-exempt but remain readable. | Palette lacks a muted neutral for disabled states; alpha-derived navy/cream tokens provide perceivable disabled styling without new brand hues. |
| `action-secondary` at rest (surface / text / border) | White `#FFFFFF` / Navy `#08063A` / Orange `#C44900` | Black `#000000` / Cream `#EFD6AC` / Cream `#EFD6AC` | Light: text 19.13:1; border Orange/White 4.88:1 and Orange/Cream 3.46:1. Dark: text/border Cream 14.88:1 vs Black, 13.56:1 vs Navy, 11.71:1 vs Burgundy. | Outlined secondary pattern distinguishes it from filled primary action in each theme. |
| `action-secondary` hover (surface / text / border) | Cream `#EFD6AC` / Navy `#08063A` / Burgundy `#43031F` | Burgundy `#43031F` / Cream `#EFD6AC` / Cream `#EFD6AC` | Light: text 13.56:1; border Burgundy/Cream 11.71:1 and Burgundy/White 16.52:1 (border preserves edge where fill matches page Cream). Dark: text/border Cream/Burgundy 11.71:1. | Warm hover feedback; border maintains component boundary when fill matches adjacent surface. |
| `action-secondary` active (surface / text / border) | Navy `#08063A` / White `#FFFFFF` / Navy `#08063A` | Cream `#EFD6AC` / Navy `#08063A` / Cream `#EFD6AC` | Light: text 19.13:1; boundary Navy/Cream 13.56:1. Dark: text 13.56:1; boundary Cream/Navy 13.56:1 and Cream/Black 14.88:1. | Strong pressed confirmation using the opposite end of the approved palette. |
| `link` default | Burgundy `#43031F` | Turquoise `#ABE6DF` | Light: 11.71:1 on Cream, 16.52:1 on White. Dark: 13.77:1 on Navy, 15.12:1 on Black, 11.89:1 on Burgundy. | Theme-specific link color matched to primary/secondary text hierarchy and brand identity. |
| `link` hover | Navy `#08063A` + underline | White `#FFFFFF` + underline | Light: 13.56:1 on Cream, 19.13:1 on White. Dark: 19.13:1 on Navy, 21.00:1 on Black, 16.52:1 on Burgundy. | Maximum-contrast hover state; underline ensures non-color indicator. |
| `link` active | Green `#183A37` | Cream `#EFD6AC` | Light: 8.76:1 on Cream, 12.36:1 on White. Dark: 13.56:1 on Navy, 14.88:1 on Black, 11.71:1 on Burgundy. | Pressed state uses an approved palette color while passing AAA. |
| `link` visited | Green `#183A37` with dotted underline | Cream `#EFD6AC` with dotted underline | Same contrast as active above; dotted underline distinguishes visited from active/default without relying on color alone. | Visited state stays within approved palette and meets non-color distinction requirement. |
| `focus-ring` (dual ring: 2px outer ring + 2px inner contrast gap) | Outer Navy `#08063A` + inner White `#FFFFFF` | Outer Turquoise `#ABE6DF` + inner Black `#000000` | Light outer: vs Cream 13.56:1, White 19.13:1, Orange 3.92:1; outer vs Green alone is 1.55:1 (fail), so inner White vs Green 12.36:1, Orange 4.88:1, Burgundy 16.52:1 provides contrast. Dark outer: vs Navy 13.77:1, Black 15.12:1, Burgundy 11.89:1, Orange 3.52:1; inner Black vs Cream 14.88:1, Orange 4.30:1. | Dual-ring focus indicator stays visible on every page, surface, feedback panel, and action fill; must not be replaced by a single low-contrast ring. |
| `feedback-success` | Green `#183A37` surface / White `#FFFFFF` text | Green `#183A37` surface / Cream `#EFD6AC` text / Turquoise `#ABE6DF` border | Light: text 12.36:1; boundary Green/Cream 8.76:1. Dark: text 8.76:1; Turquoise border 8.90:1 vs Green and 13.77:1 vs Navy page (Green/Navy 1.55:1 fails alone). | Brand green for success; dark requires turquoise border because green blends with navy page. |
| `feedback-warning` | Orange `#C44900` surface / White `#FFFFFF` text | Orange `#C44900` surface / White `#FFFFFF` text | Text 4.88:1 (passes AA normal). Boundary vs Cream 3.46:1, Navy 3.92:1, Black 4.30:1, Burgundy 3.38:1 (all ≥3:1). | Brand orange as warning surface; White is the only AA-normal text choice on Orange. |
| `feedback-error` | Burgundy `#43031F` surface / White `#FFFFFF` text | Burgundy `#43031F` surface / Cream `#EFD6AC` text / Orange `#C44900` border | Light: text 16.52:1; boundary vs Cream 11.71:1. Dark: text 11.71:1; Orange border vs Burgundy 3.38:1, vs Navy 3.92:1, vs Black 4.30:1 (Burgundy/Navy 1.16:1 fails borderless). | Burgundy error surface; dark requires orange border for separation; pair with icon/text, not color alone. |
| `feedback-info` | Turquoise `#ABE6DF` surface / Navy `#08063A` text / Navy `#08063A` border | Turquoise `#ABE6DF` surface / Navy `#08063A` text / no border required | Text 13.77:1. Light panel Turquoise/Cream 1.02:1 fails, so Navy border 13.77:1 vs Turquoise and 13.56:1 vs Cream defines edge. Dark panel vs Navy 13.77:1, Black 15.12:1, Burgundy 11.89:1 passes without border. | Turquoise informational accent; light needs navy border because turquoise/cream boundary fails 3:1. |
| `scrim` / overlay (dialog backdrop) | **PROPOSED — requires approval:** Black `#000000` at 60% alpha (`rgba(0, 0, 0, 0.6)`) | **PROPOSED — requires approval:** Black `#000000` at 60% alpha (`rgba(0, 0, 0, 0.6)`) | Non-text overlay; dims background behind dialogs so elevated surfaces/text remain readable; exact alpha to be validated against modal backgrounds. | Uses approved Black as alpha instead of introducing a new overlay hue; opaque Black would hide context. |

**Proposed additional tokens requiring approval (no new brand hues):**

| Proposed token | Value | Why necessary | Approval status |
|---|---|---|---|
| `border-subtle` / `divider-subtle` | Light: Navy `#08063A` 14% alpha; Dark: Cream `#EFD6AC` 16% alpha | Approved palette has no muted neutral; opaque Orange/Cream dividers would dominate layouts. Decorative only; essential boundaries use `border` (Orange/Cream). | **Pending UQ-017 approval** |
| `disabled-surface` / `disabled-text` / `disabled-border` | Light: Navy alpha 10%/65%/55% over White (≈ `#E6E6EB` / `#5E5D7F` / `#777693`); Dark: Cream alpha 12%/65%/55% over Black (≈ `#1D1A15` / `#9B8B70` / `#83765F`) | Approved palette lacks a muted neutral for inactive controls; derived alpha tokens provide legible (text/surface 5.04:1 L, 5.22:1 D) and perceivable (border/surface 3.52:1 L, 3.90:1 D) disabled styling without adding new brand colors. | **Pending UQ-017 approval** |
| `scrim` / overlay | Black `#000000` at 60% alpha | Dialog/modal backdrop separation; approved Black alpha rather than a new overlay color. | **Pending UQ-017 approval** |

**Component application map (candidate):**

| Surface / component | Light theme role | Dark theme role | Accessibility requirement |
|---|---|---|---|
| Navigation | `surface` White + `border` Orange; primary text Navy; links Burgundy (hover Navy, active Green); focus dual Navy/White ring; visible theme toggle. | `surface` Black + `border` Cream; primary text Cream; links Turquoise (hover White, active Cream); focus dual Turquoise/Black ring; visible theme toggle. | All labels/controls meet AA contrast; keyboard operable; no RTL/LTR breakage when switching themes. |
| Product cards | `surface` White + Orange border; title Navy; secondary Burgundy; price Navy; CTA uses primary action Orange/White; hover state mirrors secondary/link hover rules; no collection UI. | `surface` Black + Cream border; title Cream; secondary Turquoise; price Cream; CTA uses primary action Orange/White; hover state mirrors dark hover rules; no collection UI. | Text/price/CTA pass AA; focus ring visible on card/CTA; backend content only. |
| Forms | Input `surface` White + Orange border; label/text Navy; placeholder/secondary Burgundy; focus dual Navy/White ring; error uses Burgundy message/border or error feedback; disabled proposed tokens. | Input `surface` Black + Cream border; label/text Cream; placeholder/secondary Turquoise; focus dual Turquoise/Black ring; error text Cream + Orange error border/icon; disabled proposed tokens. | Validation text is localized and not color-only; input/control boundaries meet 3:1; labels associated. |
| Dialogs / menus | `surface-elevated` White + Orange border; title Navy; body secondary Burgundy; scrim proposed Black 60%; actions per button tokens. | `surface-elevated` Burgundy + Cream border; title Cream; body Turquoise; scrim proposed Black 60%; actions per button tokens. | Focus is trapped/restored as required by existing accessibility rules; dialog content meets AA; scrim proposal pending approval. |
| Footer | `surface` White + top Orange border; text Navy/Burgundy; links per Light link states. | `surface` Black + top Cream border; text Cream/Turquoise; links per Dark link states. | Same contrast/focus/link rules; responsive and RTL/LTR safe. |

**Palette combinations that fail WCAG 2.1 AA and MUST NOT be used for those roles:**

| Combination | Contrast ratio | Restriction |
|---|---|---|
| White `#FFFFFF` on Cream `#EFD6AC`; White on Turquoise `#ABE6DF` | 1.41:1; 1.39:1 | Fail normal/large text and UI; never use as text or essential boundaries. |
| Cream on White; Turquoise on White; Cream on Turquoise | 1.41:1; 1.39:1; 1.02:1 | Fail text/UI; light-on-light surfaces require dark borders (Navy/Orange/Burgundy/Green). |
| Orange on Cream; Orange on Navy; Orange on Black; Orange on Burgundy | 3.46:1; 3.92:1; 4.30:1; 3.38:1 | Fail normal text 4.5:1 (pass only large text ≥18pt/14pt bold or 3:1 UI). Never use as normal body/link text. |
| Orange on Green | 2.53:1 | Fails 3:1 UI and text; do not place orange text/borders/actions on Green surfaces without a contrasting boundary. |
| Orange on Turquoise | 3.52:1 | Fails normal text 4.5:1 (large/UI only). |
| Navy/Black/Burgundy/Cream/Turquoise on Orange as normal text | 3.92/4.30/3.38/3.46/3.52:1 | Fail normal text; White on Orange (4.88:1) is the approved normal-text choice on Orange. |
| Dark-on-dark combinations: Navy/Burgundy 1.16:1; Navy/Black 1.10:1; Navy/Green 1.55:1; Burgundy/Black 1.27:1; Burgundy/Green 1.34:1; Green/Black 1.70:1 | All below 3:1 | Fail text and UI boundaries; use light text (`Cream`/`Turquoise`/`White`) and high-contrast borders (`Cream`/`Turquoise`/`Orange`) between dark surfaces. |

**Evaluation summary**: Candidate tokens distinguish Light (warm cream/white surfaces, navy/burgundy text, orange essential borders, green active links) from Dark (navy/black/burgundy surfaces, cream/turquoise text, cream/turquoise focus/borders) without simple inversion. Hover, active, focus, disabled, and feedback states are defined separately. The three proposed derived alpha token groups above remain **unapproved** and require explicit product-owner/design approval together with the overall mapping before UQ-017 can be resolved.

#### Responsive Design Requirements

- **RS-001**: Every retained public page and reusable component is responsive; system-wide, not homepage-only.
- **RS-002**: Support mobile (320–430 px), tablet (768–1024 px), desktop (1280–1440 px), large desktop (≥1920 px) with no horizontal page overflow or clipped controls.
- **RS-003**: Navigation at all breakpoints exposes primary links, search, language switching, theme switching, cart/account actions, and mobile menus.
- **RS-004**: Catalog filters/search/pagination, product galleries, variant/quantity selectors, prices, forms, modals, order/cart summaries, About statistics/map, and footer content remain usable/readable on touch devices.
- **RS-005**: Responsive behavior holds across all four locales, both directions, and both themes, including longer Russian strings and RTL content.
- **RS-006**: Usable under browser zoom/text scaling (at least 200%) and on large desktops without excessive stretching or hierarchy loss.
- **RS-007**: Images/media adapt without distortion while preserving backend-provided aspect/content.

#### SEO Requirements

- **SEO-001 (Confirmed)**: Every indexable localized page MUST expose a self-referencing canonical URL for the active locale and language alternates (`hreflang`) for all supported locales (`fa`, `en`, `ar`, `ru`) plus `x-default` according to the agreed policy (A-003/UQ-012).
- **SEO-002 (Confirmed, Backend-verified)**: Product, category, and post metadata MUST use backend-provided `meta_tag` fields where present (`title`, `description`, `canonical_url`, `is_indexable`, `og_title`, `og_description`, `og_image`, `twitter_card`) in the selected locale, with localized fallbacks where absent. Content marked non-indexable, draft, or inactive MUST NOT be indexed.
- **SEO-003 (Confirmed)**: Static pages (home, catalog, categories, About, and retained content pages) MUST have localized titles, descriptions, Open Graph/Twitter metadata, and locale-appropriate `og:locale`, with Jolfa Coffee branding.
- **SEO-004 (Confirmed)**: Structured data (`json_ld`, `breadcrumb_ld` from backend where provided, site schema, About/Organization data) MUST be rendered for eligible pages, use localized URLs/names, and contain no legacy Adagio URLs/branding. Price/currency structured data MUST match displayed backend values and MUST NOT be fabricated when unavailable.
- **SEO-005 (Confirmed, Backend-verified)**: Sitemap MUST include localized public URLs for active products, active categories, static public pages, and published posts, exclude Collections/private routes/inactive/draft/unpublished/API endpoints, and provide language alternates where applicable.
- **SEO-006 (Confirmed, Backend-verified)**: Preserve the `docs/seo-revalidation.md` contract: secured `POST /api/revalidate` with Bearer secret (`SEO_REVALIDATE_SECRET`, server-only; 401 invalid/missing; 503 unconfigured), payload types `product`, `collection`, `category`, `post`, `all`, documented cache tags, and 300-second fallback revalidation. Localized content/paths for all locales MUST be revalidated; collection events may be accepted for compatibility without exposing Collections.
- **SEO-007 (Confirmed)**: `robots.txt` MUST keep private/account/cart/order/wishlist/API paths disallowed (including locale-prefixed variants where applicable), reference the sitemap, and preserve existing non-production `noindex, nofollow` behavior.
- **SEO-008 (Confirmed)**: Missing/unpublished products/categories MUST return proper not-found responses with non-indexable metadata and localized UI, not soft-404 indexable pages.
- **SEO-009 (Confirmed, Dependency)**: Production canonical origin, backend `site-schema`/`meta_tag`/`json_ld` Jolfa content, and localized metadata quality depend on product-owner/backend confirmation (UQ-012, D-005). Legacy hardcoded `adagiostyle.ir` assumptions must not leak into Jolfa canonical/structured data.

### Backend Integration Constraints

**Verified source of truth**: `docs/backend.yaml` (OpenAPI 3.0.3, info title "PEN API", version 1.0.0) and `docs/seo-revalidation.md`. The OpenAPI document defines no `servers`, no root `security`, and no root `tags`; security is declared per operation via `cookieAuth` (`sessionid` cookie, type `apiKey` in cookie). No endpoint, field, response shape, header, localization behavior, or commercial capability beyond these documents may be assumed.

#### Verified API Modules and Endpoints

| Module | Documented endpoints (method and path) | Auth (per OpenAPI) | Request / response schemas and verified notes |
|---|---|---|---|
| Audios | `GET /api/audios/`; `GET /api/audios/{id}/next/`; `GET /api/audios/{id}/previous/`; `GET /api/audios/random/` | Optional cookieAuth (`cookieAuth` or empty security) | `PaginatedAudioList`, `Audio` (`id`, `title`, `artist`, `url`, `cover`); `page` on list; no `lang`, no error responses documented. |
| Auth | `POST /api/auth/login/`; `POST /api/auth/resend/` | Optional cookieAuth | `Login` (`phone`, max 14) → `LoginResponse` (`detail`, `code`). Login description: OTP sent, rate limited per phone/IP. |
| Auth | `POST /api/auth/verify/` | Optional cookieAuth | `VerifyOTP` (`phone`, `code`, optional `full_name`) → `VerifyOTPResponse` (`id`, `phone`, `full_name`); 400 `ErrorResponse`. |
| Auth | `POST /api/auth/logout/` | Required cookieAuth | → `DetailResponse`; 401 `ErrorResponse`. |
| Auth | `GET`, `PATCH /api/auth/me/` | Required cookieAuth | `UserResponse`; PATCH accepts `PatchedUserUpdate` (`full_name`, `avatar`, both optional); 400/401 `ErrorResponse`. |
| Auth | `GET /api/auth/csrf/` | Optional cookieAuth | → `DetailResponse`; summary "Set CSRF cookie"; description says call once on app load; no CSRF header documented in OpenAPI. |
| Addresses | `GET`, `POST /api/auth/addresses/`; `GET`, `PUT`, `PATCH`, `DELETE /api/auth/addresses/{id}/` | Required cookieAuth | `PaginatedAddressList`, `Address`, `AddressWrite`, `PatchedAddressWrite`; DELETE returns 204; province/city are read objects in `Address` and integer IDs in `AddressWrite`; no `lang`. |
| Provinces / Cities | `GET /api/auth/provinces/`; `GET /api/auth/provinces/{province_id}/cities/`; `GET /api/auth/cities/` | Optional cookieAuth | `Province[]`, `City[]`, `PaginatedCityList`; city list supports `page`; no `lang`; no country field documented. |
| Cart | `GET /api/cart/`; `POST /api/cart/items/`; `PATCH`, `DELETE /api/cart/items/{sku}/` | Optional cookieAuth; guest cart identified by `cart_token` cookie per description | `AddCartItem` (`sku`, `quantity` ≥1), `PatchedUpdateCartItem` (`quantity`), `Cart` (`id`, `token`, `items`, `total_price`), `CartItem` (`id`, `sku`, `slug`, `image`, `quantity`, `product_title`, `available_stock`, `size`, `price` integer, `compare_price` string). All accept `lang`; 200/201/400/404 documented. |
| Products | `GET /api/products/` | Optional cookieAuth | Params: `category` (single slug), `collections` (string array, comma-separated; out of scope), `featured`, `in_stock`, `lang` (`ar`/`en`/`fa`/`ru`, default `fa`), `ordering` (`created_at`, `published_at`, `title`, `price`, optional `-` prefix), `page`, `page_size`, `search`. Response `PaginatedProductListList` → `ProductList[]` (`id`, `title`, `slug`, `short_description`, `featured`, `published_at`, `images`, `variants`, `collections_list`). Only active products; out-of-stock products always sorted last with `-id` tie-breaker. |
| Product detail | `GET /api/products/{slug}/` | Optional cookieAuth | Params: `lang`, `slug`. Response `ProductDetail` (`id`, `title`, `slug`, `short_description`, `description`, `status`, `published_at`, `featured`, `collections`, `category` CategoryMinimal, `images`, `audio` opaque object/null, `variants`, `is_in_wishlist`, `meta_tag`, `json_ld` opaque object, `breadcrumb_ld` opaque object, `created_at`, `updated_at`). |
| Product reviews / Reviews | `GET /api/products/{slug}/reviews/`; `GET`, `POST /api/reviews/`; `GET`, `PUT`, `PATCH`, `DELETE /api/reviews/{id}/` | GET product reviews and GET reviews optional; POST/PUT/PATCH/DELETE reviews required cookieAuth | `lang` on all; product reviews use `page`, `page_size` (max 100) → `ReviewPagination`; reviews list → `PaginatedReviewReadList`; `ReviewWrite` (`product` slug, `rating` 1–5, `comment`), `PatchedReviewWrite`, `ReviewRead` (`id`, `user` ReviewUser, `product` ReviewProduct, `rating`, `comment`, `status` ReviewStatusEnum, `status_display`, timestamps); DELETE 204. |
| Categories | `GET /api/categories/`; `GET /api/categories/{slug}/` | Optional cookieAuth | List params: `lang`, `ordering`, `page`, `page_size`, `search` → `PaginatedCategoryListList` (`CategoryList`: `id`, `title`, `slug`, `parent`, `short_description`, `image`, `image_dark`, `is_active`). Detail: `lang`, `slug` → `CategoryDetail` (adds `parent_detail`, `description`, `children`, `products` array of `ProductList`, `meta_tag`, `json_ld`, `breadcrumb_ld`, timestamps). No category write endpoint documented; `CategoryDetail.products` is not documented as paginated. |
| Collections (OUT OF SCOPE) | `GET /api/collections/`; `GET /api/collections/{slug}/` | Optional cookieAuth | `PaginatedCollectionListList`, `CollectionDetail`, `CollectionList`; explicitly excluded from frontend scope. Product responses still include collection fields. |
| Wishlist | `GET /api/wishlist/`; `POST /api/wishlist/items/`; `DELETE /api/wishlist/items/{slug}/` | **Required** cookieAuth (per OpenAPI; conflicts with existing guest-wishlist architecture note) | All accept `lang`; `AddWishlistItem` (`slug`); returns `WishlistItem[]` (`slug`, `title`, `created_at`), not paginated; POST returns 201; 400/404 documented. |
| Orders | `GET`, `POST /api/orders/` | Required cookieAuth | GET params `page`, `page_size` (max 100), `status` (OrderStatusEnum) → `OrderListPagination` (`OrderList`); POST `CreateOrder` (`address_id`, optional `customer_note`) → `Order`; 201/400/401 documented. No `lang`. |
| Order detail/edit | `GET /api/orders/{token}/`; `PATCH /api/orders/{token}/address/`; `POST /api/orders/{token}/cancel/`; `POST /api/orders/{token}/items/`; `PATCH`, `DELETE /api/orders/{token}/items/{item_id}/` | Required cookieAuth | `Order` (`token`, `order_number`, `status`, `shipping_status`, `subtotal_amount`, `shipping_amount`, `discount_amount`, `total_amount`, `tracking_code`, `shipping_company`, `customer_note`, `expires_at`, `paid_at`, `is_payable`, `is_expired`, `created_at`, `address`, `items`); `OrderItem` (`id`, `title`, `sku`, `options` opaque, `quantity`, `unit_price`, `total_price`, `image`); inputs `PatchedOrderAddressUpdate`, `AddOrderItem`, `PatchedUpdateOrderItemQuantity`; 400/404 documented. No `lang`. |
| Checkout / Payments | `POST /api/orders/{token}/pay/`; `GET /api/checkout/gateways/`; `GET`, `POST /api/payments/callback/{gateway_origin}/` | Pay and gateways required cookieAuth; callback optional/public | Pay body `CreatePayment` (`gateway_id`); 200 described as "Redirect URL to the payment gateway" with **no response schema**; 400/401/404. Gateways → `Gateway[]` (`id`, `title`, `badge`, `is_installment`, `description`, `min_amount`, `max_amount`; credentials never serialized); 401. Callback params `Authority`, `Status`, `gateway_origin`; 302 redirects to `{FRONTEND_BASE_URL}/orders/{token}/result?status=success|failed` or `/orders/result?status=error` (unprefixed). Payment callback is authoritative only via refetching order status. No `lang`. |
| Blog / Posts | `GET /api/blog/posts/`; `GET /api/blog/posts/{slug}/` | Optional cookieAuth | List params: `allow_comments`, `author`, `category`, `featured`, `lang` (`ar`/`en`/`fa`/`ru`), `min_views`, `ordering`, `page`, `period` (`today`/`week`/`month`/`year`), `published_after`, `published_before`, `search` → `PaginatedPostListList` (`PostList`); detail `lang`, `slug` → `PostDetail`. `PostList`/`PostDetail` include `language` LanguageEnum, `title`, `slug`, `excerpt`, `content_html`, `featured_image`, `category`, `author` (Author), `meta_tag`, `json_ld`, `breadcrumb_ld`, `related_products` (opaque array), `published_at`, `updated_at`. No post write endpoint outside Bot. |
| Gallery | `GET /api/gallery/customers/`; `GET /api/gallery/customers/{id}/` | Optional cookieAuth | `PaginatedCustomerGalleryList`; `CustomerGallery` (`id`, `image`, `customer_name`, `caption`, `score` 1–10, `created_at`); list supports `page`, `page_size`; no `lang`. |
| Site settings | `GET /core/footer-badges/` | Required cookieAuth | `FooterBadge[]` (`id`, `title`, `html`, `html_2`, `priority`); no `lang`; no error responses documented. Note: path is `/core/footer-badges/` not `/api/...`. |
| SEO | `GET /api/seo/site-schema/`; `GET /api/seo/sitemap/categories/`; `GET /api/seo/sitemap/collections/`; `GET /api/seo/sitemap/products/`; `GET /api/seo/sitemap/posts/`; `POST /api/seo/bot/metatags/` | Site schema and sitemap GETs optional cookieAuth; bot metatags has no security documented | `SiteSchema` (`organization`, `website` opaque objects); `SitemapItem[]` (`slug`, `updated_at`), `PostSitemapItem[]` (`slug`, `language`, `updated_at`, posts endpoint accepts `lang`); collections sitemap out of scope; bot endpoint accepts `MetaTagCreate`. OpenAPI sitemap responses are plain arrays while `docs/seo-revalidation.md` says paginated responses are also supported. |
| Bot / Torob (backend-only, not storefront) | `POST /api/bot/products/`; `GET`, `POST /api/bot/sizes/`; `GET`, `PUT`, `PATCH /api/blog/bot/posts/{slug}/`; `POST /api/blog/bot/posts/{slug}/media/`; `DELETE /api/blog/bot/posts/{slug}/media/{id}/`; `POST /api/blog/bot/posts/create/`; `POST /api/torob_api/v3/products` | Bot endpoints have no security requirement documented; Torob declares empty security and 403 description requires `X-Torob-Token` header | Schemas `ProductCreate`, `ProductTranslationInput`, `ProductVariantCreate`, `ProductImageCreate`, `ProductSize`, `SizeAttribute`, `PostCreate`, `PatchedPostCreate`, `PostMediaCreate`, `TorobRequest`, `TorobResponse`, `TorobProduct`. Must not be called from storefront UI. Auth annotations are missing/ambiguous. |

**All documented schema names (grouped)**: Auth/Account — `Login`, `LoginResponse`, `VerifyOTP`, `VerifyOTPResponse`, `UserResponse`, `PatchedUserUpdate`, `DetailResponse`, `ErrorResponse`. Geography/Address — `Address`, `AddressWrite`, `PatchedAddressWrite`, `Province`, `City`, `PaginatedAddressList`, `PaginatedCityList`. Catalog — `ProductList`, `ProductDetail`, `ProductVariant`, `ProductVariantSize`, `ProductVariantSizeAttribute`, `ProductImage`, `ProductImageCreate`, `ProductCreate`, `ProductTranslationInput`, `ProductVariantCreate`, `ProductStatusEnum`, `MediaKindEnum`, `CategoryList`, `CategoryMinimal`, `CategoryDetail`, `PaginatedProductListList`, `PaginatedCategoryListList`. Cart/Wishlist/Orders — `AddCartItem`, `PatchedUpdateCartItem`, `Cart`, `CartItem`, `AddWishlistItem`, `WishlistItem`, `CreateOrder`, `Order`, `OrderList`, `OrderListPagination`, `OrderItem`, `OrderStatusEnum`, `ShippingStatusEnum`, `AddOrderItem`, `PatchedUpdateOrderItemQuantity`, `PatchedOrderAddressUpdate`, `CreatePayment`, `Gateway`. Reviews/Blog — `ReviewWrite`, `PatchedReviewWrite`, `ReviewRead`, `ReviewProduct`, `ReviewUser`, `ReviewStatusEnum`, `ReviewPagination`, `PaginatedReviewReadList`, `PostList`, `PostDetail`, `PaginatedPostListList`, `PostCreate`, `PatchedPostCreate`, `PostStatusEnum`, `Author`, `PostMedia`, `PostMediaCreate`. SEO/Content/Settings — `MetaTag`, `MetaTagCreate`, `TwitterCardEnum`, `SiteSchema`, `SitemapItem`, `PostSitemapItem`, `FooterBadge`, `CustomerGallery`, `PaginatedCustomerGalleryList`, `Audio`, `PaginatedAudioList`, `LanguageEnum`. Bot/Torob — `TorobRequest`, `TorobResponse`, `TorobProduct`. Excluded Collections — `CollectionList`, `CollectionDetail`, `PaginatedCollectionListList`.

#### Authentication and Session Constraints (Verified)

- The only documented security scheme is `cookieAuth` (`sessionid` cookie). Session/authentication traffic and CSRF flow must continue through the existing same-origin proxy pattern so cookies work reliably in the browser.
- Catalog reads, categories, posts, reviews reads, provinces/cities, gallery, audios, sitemap GETs, site schema, CSRF, login/verify/resend, and payment callbacks allow optional/anonymous access; addresses, `me`, logout, wishlist, orders, checkout gateways, and `/core/footer-badges/` require authentication per OpenAPI.
- Guest cart is explicitly supported via the backend-issued `cart_token` cookie; guest wishlist is **not** documented as supported by OpenAPI (required auth), creating a conflict with the existing architecture note (UQ-010).
- Mutating requests in the existing frontend use the CSRF endpoint's `csrftoken` cookie and `X-CSRFToken` header; OpenAPI does not document the CSRF header contract, so existing behavior must be preserved and verified.
- The payment callback is public, must not trust query status, and the frontend must refetch the order to display authoritative status. Callback redirect paths are unprefixed and do not include locale (UQ-013).
- Documented orders/checkout/addresses are domestic-market contracts (province/city only); there is no documented country field, international shipping, tax, or international payment method.

#### Localization Mechanism (Verified)

- The documented mechanism is the `lang` query parameter with enum `ar`, `en`, `fa`, `ru` and default `fa`; unsupported values return HTTP 400. No `Accept-Language` header, locale header, or path-based backend localization is documented.
- `lang` is documented on: products list/detail, product reviews and reviews endpoints, categories list/detail, collections (out of scope), cart endpoints, wishlist endpoints, blog posts list/detail, and posts sitemap.
- `lang` is **not** documented on: auth endpoints, addresses, provinces/cities, orders and order editing, checkout gateways, payment callback, audios, gallery, footer badges, site schema, product/category sitemaps, or Torob.
- Product write schema `ProductCreate` accepts a `translations` map keyed by content language code with `title`, `short_description`, and `description` (`ProductTranslationInput`). Top-level product title/short_description/description are in the default content language. There is no documented translation map for variant sizes/attributes, image captions/alt text, category descriptions, or meta tags, and no fallback rule for missing translations.
- Categories and posts expose `lang` on reads; posts also expose a persisted `language` field and language-aware sitemap items. Product/category schemas expose a single `slug` with no localized slug field.
- Error messages (`ErrorResponse.detail`) have no documented locale parameter or localization contract.

#### Catalog, Search, Filtering, Pagination, and Category Constraints (Verified)

- Product list returns only `status='active'` products per description. It supports `search` (title/slug/short_description per description), single `category` slug, `collections` (out of scope), `featured` boolean, `in_stock` boolean, `ordering` (`created_at`, `published_at`, `title`, `price`; prefix `-` for descending), `page`, `page_size`, and `lang`.
- Default product ordering is `published_at` with an automatic `-id` tie-breaker. Out-of-stock products (no in-stock active variant) always sort after in-stock products regardless of chosen ordering/filter.
- Paginated responses use `{count, next, previous, results}`. `page_size` is documented on products, categories, collections, gallery, orders (max 100), and reviews (max 100); no maximum is documented for products/categories/collections/gallery.
- No price-range, brand, roast, origin, weight, grind, or attribute filters are documented. No dedicated global search endpoint is documented; product search is available through `/api/products/?search=`.
- Category detail includes a nested `products: ProductList[]` array with no documented pagination, while `/api/products/?category={slug}` provides paginated category products. Category write endpoints are not documented.
- Reviews are documented as a backend capability with moderation statuses (`pending`, `approved`, `rejected`); no existing storefront review UI was identified in the current repository, and no new review feature is confirmed by this brief.
- Product detail/list responses can include collection fields (`collections`, `collections_list`) even though Collections UI/API usage is excluded. Existing recommendation code that filters by collection must not be treated as a required pattern for the new scope.

#### Pricing and Currency Contract (Verified)

- Product variants expose read-only `price` (integer, nullable) and `compare_price` (integer, nullable), computed as `base_price_usd × latest USD rate` rounded to `PRICE_ROUNDING_STEP` per the field description. `price` is null when no exchange rate is available; `compare_price` is null when there is no discount or no rate.
- `base_price_usd` and `compare_price_usd` exist only in `ProductVariantCreate` (write payload for backend/bot product creation), not in `ProductVariant` read responses. The frontend must not compute display prices from them.
- Cart exposes `total_price` (integer) and item `price` (integer) / `compare_price` (string). Orders expose integer `subtotal_amount`, `shipping_amount`, `discount_amount`, `total_amount`, item `unit_price`/`total_price`. Gateways expose nullable integer `min_amount`/`max_amount`. No schema or parameter exposes a currency code, symbol, scale, ISO code, or exchange-rate selection.
- There is no currency endpoint, no multi-currency selector, and no documented rule for which currency the computed local-currency integer represents. The existing frontend `formatPrice` hardcodes Persian digits and "تومان"; this must not be assumed for the transformed platform (UQ-003).

#### Media and Image Constraints (Verified)

- `ProductImage`: `id`, `image` (URI, nullable), `media_kind` enum (`gallery`, `size_chart`, `fabric_guide`, `design`), `caption`, `alt_text`, `is_primary`. The create schema accepts `image`, `media_kind`, `caption` (max 255), `alt_text` (max 255), `is_primary`.
- Categories expose nullable `image` and `image_dark` URIs; Collections expose the same but are out of scope.
- `ProductDetail.audio` is an opaque object or null; `Audio` schema separately documents `id`, `title`, `artist`, `url`, `cover`. Audio has no `lang` parameter and no documented localization.
- Posts expose `featured_image`, `media` (`PostMedia`: `file`, `alt_text`, `is_video`) and media create schema with file/alt/uploaded_at; post content is rendered via `content_html`.
- No product video, 360 media, or localized image metadata contract is documented. Current frontend image host allowlist must be reviewed/configured for the new backend host during implementation planning (not changed in this phase).

#### Error and Validation Contract (Verified)

- Documented error shape is `ErrorResponse { detail: string }`; `DetailResponse { detail: string }`. Only selected endpoints document 400/401/403/404 responses; many endpoints document no error responses at all. DRF-style top-level field-error maps are not documented in OpenAPI, though existing frontend error normalization handles them.
- There is no documented localization mechanism for backend error messages, and most mutating endpoints do not accept `lang`. Frontend validation messages are frontend-owned and must be localized; backend business error precedence/display behavior needs agreement (UQ-009).
- Existing security and authoritativeness rules remain: authorization/order ownership, payment status via refetch, order payable/expired state, and gateway validity are backend-authoritative; frontend must not trust query parameters for payment status.

#### Existing Frontend Architecture Constraints (Verified in Repository)

- The repository is a frontend-only Next.js 15 App Router application (React 19, TypeScript, Tailwind CSS v4, shadcn/ui on Base UI, TanStack React Query v5, react-hook-form + zod). It communicates with an external backend via `NEXT_PUBLIC_BACKEND_BASE_URL` and documented environment variables.
- Stateful/authenticated traffic (auth, cart, wishlist, addresses, orders, checkout) uses same-origin Next.js Route Handlers that proxy to the backend, forward cookies, and handle CSRF via `X-CSRFToken` and `Set-Cookie` forwarding. Public catalog data is fetched server-side with Next.js caching and cache tags, with 300-second fallback revalidation and on-demand revalidation via the documented `/api/revalidate` contract.
- Existing domain data layers (`lib/`, `services/`, `hooks/`, `types/`) and query-key patterns must be preserved. Localization, theme, responsiveness, and rebranding must extend these established patterns (e.g., threading `lang`, locale-aware caching/tags, locale-aware metadata/SEO); replacing the API client, proxy, service layer, or hooks requires a concrete technical justification and product-owner approval.
- Current-state gaps to be addressed through the specification/planning phases (not modified in this specification phase): legacy Adagio branding/metadata/domain, Persian hardcoded layout (`lang="fa"`, `dir="rtl"`), dark-only styling, hardcoded `formatPrice` currency label, Persian-only error fallback, legacy Collections routes/links, legacy `/store` route paths versus the confirmed `/products` structure, and missing locale propagation into catalog fetches/cache keys.
- Existing test suites, lint/build expectations, and the SEO revalidation contract must remain valid; this phase creates only specification documentation.

#### Existing Non-Collection Feature Inventory (Verified in Repository)

| Feature | Existing frontend surface (verified) | Documented backend contract | Preservation / scope requirement |
|---|---|---|---|
| Authentication & profile | `app/login`, `app/login/[phonenumber]`, `app/profile`, `app/api/auth/*`, `hooks/useMe.ts`, `hooks/useMembership.ts`, `services/auth.service.ts` | Login/resend/verify/logout, `me` PATCH, CSRF, addresses, provinces/cities | Preserve OTP/session/cookie/CSRF/membership behavior; localize static UI (EX-001). |
| Cart | `app/store/cart`, `app/api/cart/*`, `lib/cart.ts`, `CreateOrderModal` | Cart GET, add item, update/delete item; guest `cart_token`; `lang` supported | Preserve architecture, calculations, quantities, backend interactions; localize static UI (EX-002). |
| Wishlist | `app/store/wishlist`, `app/api/wishlist/*`, `lib/wishlist.ts` | Wishlist GET/add/delete require `cookieAuth`; `lang` supported; guest support undocumented | Preserve existing surface; resolve guest-vs-auth conflict via UQ-010 (EX-003). |
| Orders, checkout, payment | `app/store/orders*`, `app/orders/[token]/result`, `app/store/orders/result`, `app/api/orders/*`, `app/api/checkout/gateways`, `services/orders.service.ts`, `lib/checkout.ts` | Orders, order detail/edit/items/cancel, gateways, pay, callback (see endpoint table) | Preserve creation, lifecycle, amounts, invoice semantics, gateway flow, callback/refetch behavior; no international checkout/payment/tax (EX-004). |
| Product reviews | No dedicated storefront review UI identified in current `app/` and `components/` review | Product reviews and review CRUD endpoints; `lang` supported | Preserve any existing functionality; do not add new feature without approval; record open UI scope (EX-005). |
| Blog | `app/blog`, `app/blog/[slug]`, `lib/blog.ts` | Posts list/detail with `lang`, metadata, `content_html` | Preserve pages/content rendering and localized requests; no invented fallback (EX-006). |
| Audio | `components/ProductPage/ProductAudioTeaser.tsx`, `app/api/audio/route.ts` | Audio endpoints and opaque product `audio`; no `lang` | Preserve teaser/proxy; do not falsely translate dynamic audio fields (EX-007). |
| Customer gallery | Homepage `app/page.tsx` fetch of `/api/gallery/customers/` | Gallery endpoints; no `lang` | Preserve display; localize static labels; backend fields verbatim (EX-008). |
| Footer badges | No current frontend usage found in `app/` or `components/` | `/core/footer-badges/` requires `cookieAuth`; no `lang`; not under `/api/` | Do not invent new public usage/endpoint assumptions; preserve any existing usage; confirm handling (EX-009, UQ-005/UQ-009). |
| Contact & static pages | `app/contact-me`, `app/about`, `app/terms`, `app/store/order-guide`, `components/NewsletterForm.tsx` | No documented contact/newsletter endpoint | Preserve pages; replace legacy Adagio contact/content only with approved Jolfa inputs (UQ-014); newsletter must not present fake API-backed success in production (EX-010, UQ-005). |

### Scope Exclusions and Non-Goals

- **SX-001 — Collections (explicitly out of scope)**: Collections backend API usage from the frontend (`/api/collections/`, `/api/collections/{slug}/`, collection sitemap), collection pages/routes, collection navigation/links/showcases, collection filters, collection-based product recommendations, and collection-specific schema/UI are excluded. Collection fields returned inside product payloads must be ignored without breaking product views.
- **SX-002 — No backend changes**: No backend feature, endpoint, field, authentication scheme, or data model changes are made in this specification phase. Backend additions required to satisfy confirmed requirements (e.g., currency metadata) must be separately approved and coordinated (D-001/UQ-003).
- **SX-003 — No implementation work in this phase**: No frontend components, application logic, dependencies, environment variables, mock API responses presented as real data, or implementation-stage tasks are produced here.
- **SX-004 — No pricing/currency invention**: No exchange-rate calculation, hardcoded product prices, invented currency symbols/labels, multi-currency conversion, new pricing engine, or new pricing logic.
- **SX-005 — No invented content**: No invented About location/coordinates, English/Arabic/Russian marketing translations, product specifications, product descriptions, prices, stock, contact details, legal copy, map provider behavior, or brand assets/claims.
- **SX-006 — No B2B/wholesale commerce**: No B2B-specific pricing or purchasing workflows, tiered/volume pricing, minimum order quantities, wholesale account approval, RFQs/quotes, or net terms. The word "wholesale" does not expand the backend commerce scope.
- **SX-007 — No new locales or machine translation**: Only `fa`, `en`, `ar`, and `ru` are in scope; automatic machine translation of dynamic or About/marketing content is excluded.
- **SX-008 — No storefront admin/bot/Torob exposure**: Bot endpoints and Torob integration endpoints are backend-only and must not be exposed in customer-facing UI or client code.
- **SX-009 — Private/account routes are not SEO landing pages**: Cart, wishlist, login, profile, orders, payment result, and API routes are excluded from indexable sitemap entries and must be disallowed from crawling.
- **SX-010 — No international commerce**: International checkout, international shipping, international payment methods, international tax calculations, and international delivery promises are explicitly excluded. Do not advertise or imply international delivery availability.
- **SX-011 — No changes to existing commerce rules**: No new payment methods, no changes to payment conditions/transactional workflows, no new order statuses/workflows, no changes to cart/order/invoice calculations or business rules.
- **SX-012 — No new product review/feature expansion**: Do not add new review, audio, gallery, footer badge, newsletter, or contact features beyond existing preserved functionality unless separately approved; backend capabilities alone do not authorize new UI.

### Acceptance Criteria

- **AC-001 — Brand, locale routes, and direction**: 100% of inspected public pages/metadata use Jolfa Coffee branding with 0 legacy Adagio references visible; all four catalog URLs (`/products`, `/en/products`, `/ar/products`, `/ru/products`) render localized UI and backend dynamic content with correct `lang`/`dir` (`fa`/`ar` RTL; `en`/`ru` LTR); Persian has no prefix; locale switching reaches the equivalent page without losing valid query state.
- **AC-002 — Catalog behavior**: Search, category filter, featured filter, stock filter, ordering, and pagination use only documented backend parameters; only active backend products appear; Collections UI/filter/links are absent; empty/error states are localized; no delivery/international-commerce claims appear.
- **AC-003 — Product detail and price integrity**: Product detail displays localized backend content, media, audio (when present), variants, stock, and exact backend price/compare-price values; null prices are not shown as zero/converted values; compare prices only appear when valid and greater than current price; 0 hardcoded prices or client-side currency conversions; missing specification fields are not invented.
- **AC-004 — Static UI translation**: 100% of frontend-owned UI strings across navigation, buttons, forms, validation, loading/empty/error states, accessibility labels, and static metadata are translated for all four locales; 0 untranslated Persian UI strings appear on non-Persian pages; 0 invented dynamic/About marketing translations are published.
- **AC-005 — Theme and color system**: Main navigation provides an accessible, visible light/dark theme switch on all retained pages/locales/breakpoints; selected theme applies consistently to all components and states (buttons, forms, navigation, product cards, dialogs, loading/empty/error) and persists across reload/navigation/locale switch where storage is available; Light and Dark define separate semantic tokens (backgrounds, surfaces, primary/secondary text, borders, primary/secondary actions, links, interactive states) from the approved palette without simple inversion; all checked text/UI components meet WCAG 2.1 AA contrast in both themes; theme switching does not break RTL/LTR layouts or localized content.
- **AC-006 — Responsive**: 100% of checked retained templates have no horizontal page overflow or unreachable primary controls at 320–430, 768–1024, 1280–1440, and ≥1920 px viewports across all four locales, both directions, and both themes; touch/mobile flows for catalog, product, About, navigation, cart, account, and orders are usable.
- **AC-007 — About Us**: Persian About page contains the exact approved story quote, 120+ daily customers, 97% satisfaction, 5+ years experience, and official Instagram link `https://www.instagram.com/jolfa_coffee`; 0 fabricated coordinates/locations/marketing translations are published; the interactive business-location map and approved `en`/`ar`/`ru` content appear once the pending inputs are supplied; no Adagio content remains.
- **AC-008 — SEO**: Indexable localized pages emit self-canonical and language alternates (`fa`, `en`, `ar`, `ru`, plus agreed `x-default`), localized metadata/OG, and backend-driven structured data with no Adagio references; sitemap includes localized public product/category/static/post URLs and excludes Collections/private/inactive/draft URLs; robots and the documented revalidation contract remain intact; missing content yields localized not-found/noindex.
- **AC-009 — Backend integration and business-logic preservation**: No undocumented endpoint/field is introduced; existing same-origin proxy/cookie/CSRF and server-side cached catalog patterns remain; existing pricing, cart behavior, payment methods/conditions/flow, order creation/management, invoice data/presentation semantics, and authentication/session behavior show 0 behavioral changes; 0 client-side amount recalculations; existing non-collection flows remain functional with localized static UI.
- **AC-010 — Accessibility**: 0 critical automated accessibility violations and 0 keyboard traps on primary templates across both themes, both directions, and all four locales; theme/language/navigation controls are keyboard/screen-reader operable with localized names; semantic structure, focus visibility, image alternatives, and WCAG 2.1 AA contrast pass in both themes.
- **AC-011 — Commercial scope boundaries**: 0 international checkout, international shipping, international payment method, international tax, or international delivery features/claims exist; online purchasing uses only the existing domestic/backend-supported flow; 0 new payment methods, pricing logic, currency conversion, B2B/wholesale pricing, MOQ, wholesale account approval, or quote workflows exist; no UI copy advertises or implies international delivery.
- **AC-012 — Collections exclusion**: 0 Collections pages, routes, navigation links, filters, showcases, recommendations, collection sitemap entries, or collection-specific UI appear anywhere in the customer-facing experience, including under locale prefixes; product pages remain functional when backend payloads contain collection fields.
- **AC-013 — Existing feature preservation**: All listed existing non-collection features (authentication/profile, cart, wishlist, orders, checkout/payment, product reviews where surfaced, blog, audio, gallery, footer badges, contact/static pages) are accounted for in the implementation scope; 0 existing non-collection features are removed merely due to rebranding; no feature without documented backend support presents fabricated API behavior; all preserved surfaces receive Jolfa branding, four-locale static UI, theme, and responsive treatment.

### Key Entities *(include if feature involves data)*

- **Locale**: One of `fa` (default, unprefixed URL, RTL), `en` (prefixed `/en`, LTR), `ar` (prefixed `/ar`, RTL), `ru` (prefixed `/ru`, LTR). Drives URL prefix, document language/direction, frontend UI translation, localized SEO metadata, and the backend `lang` query parameter where supported.
- **Product (backend-verified)**: `id`, `title`, `slug`, `short_description`, `description`, `status` (`draft`, `active`, `archived`), `published_at`, `featured`, `category` (CategoryMinimal), `images[]`, `variants[]`, `audio` (opaque/null), `is_in_wishlist`, `meta_tag`, `json_ld`, `breadcrumb_ld`, timestamps. `ProductList` exposes a subset (`id`, `title`, `slug`, `short_description`, `featured`, `published_at`, `images`, `variants`, `collections_list`; collection fields ignored).
- **ProductVariant (backend-verified)**: `id`, `sku`, `size` (`name`, `label`, `attributes[]` of `key`, `value`, `sort_order`), `size_name`, `price` (nullable integer, computed local-currency value), `compare_price` (nullable integer, computed local-currency value), `stock` (integer), `is_active` (boolean). No currency code property exists.
- **ProductImage (backend-verified)**: `id`, `image` (URI/null), `media_kind` (`gallery`, `size_chart`, `fabric_guide`, `design`), `caption`, `alt_text`, `is_primary` (boolean).
- **Category (backend-verified)**: `id`, `title`, `slug`, `parent`, `parent_detail`, `short_description`, `description`, `is_active`, `image`, `image_dark`, `children[]`, `products[]` (CategoryDetail), `meta_tag`, `json_ld`, `breadcrumb_ld`, timestamps. Localized dynamic fields resolved via backend `lang` on reads; no category write contract documented.
- **Cart / CartItem (backend-verified)**: Cart `id`, `token`, `items[]`, `total_price` (integer). CartItem `id`, `sku`, `slug`, `image`, `quantity`, `product_title`, `available_stock`, `size`, `price` (integer), `compare_price` (string). Guest cart uses backend-issued cookie; no currency metadata.
- **Order / OrderItem / Gateway (backend-verified)**: Order `token`, `order_number`, `status` (`pending_payment`, `processing`, `paid`, `cancelled`, `expired`, `refunded`), `shipping_status` (`pending`, `processing`, `shipped`, `delivered`, `returned`), `subtotal_amount`, `shipping_amount`, `discount_amount`, `total_amount`, `tracking_code`, `shipping_company`, `customer_note`, `expires_at`, `paid_at`, `is_payable`, `is_expired`, `created_at`, `address`, `items[]`. OrderItem `id`, `title`, `sku`, `options` opaque, `quantity`, `unit_price`, `total_price`, `image`. Gateway `id`, `title`, `badge`, `is_installment`, `description`, `min_amount`, `max_amount`. No currency metadata or `lang` support is documented for these.
- **MetaTag / Structured Data (backend-verified)**: `title` (max 60), `description` (max 160), `canonical_url`, `is_indexable`, `og_title` (max 95), `og_description` (max 200), `og_image`, `twitter_card` (`summary`, `summary_large_image`). `SiteSchema` has opaque `organization` and `website` objects. `json_ld` and `breadcrumb_ld` shapes are undocumented opaque objects.
- **SitemapItem / PostSitemapItem (backend-verified)**: `SitemapItem` has `slug`, `updated_at`; `PostSitemapItem` adds `language` (LanguageEnum). Sitemap endpoints are `/api/seo/sitemap/{products|categories|posts}/` in scope; collections excluded; `docs/seo-revalidation.md` also states paginated responses are supported.
- **SiteSettings / Utility content (backend-verified, preserved surfaces)**: `FooterBadge` (`title`, `html`, `html_2`, `priority`), `CustomerGallery` (`image`, `customer_name`, `caption`, `score`, `created_at`), `Audio` (`title`, `artist`, `url`, `cover`), `ReviewRead`/`ReviewWrite` etc., `Post*` blog models with `language` and `lang` read support. Their localization/usage constraints are governed by UQ-005/UQ-009/EX table.
- **AboutContent (confirmed source, pending inputs)**: Approved Persian story quote (exact text in AU-001), statistics (daily customers 120+, satisfaction 97%, experience 5+ years), official Instagram URL `https://www.instagram.com/jolfa_coffee`, business location/map coordinates and map provider (pending — must remain open decision), approved translations for `en`/`ar`/`ru` (pending — must remain open decision).
- **ThemePreference**: `light` or `dark`, persisted per visitor where browser storage is available; default when unset is an implementation assumption (A-004).
- **Brand Color Palette**: Complete approved eight-color Jolfa Coffee palette — Navy `#08063A`, Orange `#C44900`, Burgundy `#43031F`, White `#FFFFFF`, Green `#183A37`, Cream `#EFD6AC`, Turquoise Blue `#ABE6DF`, and Black `#000000` (UQ-016 resolved). The palette is available in both themes; colors may serve different semantic roles per theme.
- **Semantic Color Token**: Theme-specific (`light`/`dark`) design token for page backgrounds, surfaces, primary text, secondary text, borders, primary actions, secondary actions, links, and interactive states; assigned from the approved palette based on contrast/readability/accessibility/brand consistency, never by simple inversion. A candidate mapping with measured WCAG 2.1 AA contrast ratios is recorded under **Proposed Light/Dark Semantic Color-Token Mapping (Pending UQ-017 Approval)**; final mapping and proposed derived alpha tokens are pending approval (UQ-017).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001 — Brand and locale coverage**: 100% of tested public templates render Jolfa Coffee branding with 0 legacy Adagio references and are available in all four locales with correct `lang`/`dir`, locale-appropriate URL prefixes, localized UI, and backend content requested with the correct documented `lang` value; 0 Collections routes/links appear in public navigation, catalog filters, or sitemap.
- **SC-002 — Price accuracy**: 100% of checked product, compare-price, cart, order, and gateway displays match backend response values exactly, with 0 client-side currency conversions and 0 hardcoded product prices; null backend prices never render as `0` or a guessed value.
- **SC-003 — Translation completeness**: 100% of frontend-owned UI strings (navigation, controls, forms, validation, empty/error/loading states, accessibility labels) are translated for `fa`, `en`, `ar`, and `ru`; 0 untranslated Persian UI strings appear on non-Persian pages, and 0 invented dynamic/About marketing translations are published.
- **SC-004 — Theme persistence and consistency**: Across supported browsers/devices, a selected theme remains active after reload, navigation, and locale switch in 100% of tested cases (where storage is available), and both themes apply consistently to all tested pages/states using separate Light/Dark semantic tokens from the approved palette without simple inversion, with no RTL/LTR or localized-content layout breakage.
- **SC-005 — Responsive coverage**: 100% of checked retained templates have no horizontal page overflow or unreachable primary controls across 320–430, 768–1024, 1280–1440, and ≥1920 px viewports, all four locales, both reading directions, and both themes; all existing non-collection pages remain usable.
- **SC-006 — About Us fidelity**: 100% of required About elements (exact approved Persian quote, 120+ daily customers, 97% satisfaction, 5+ years experience, official Instagram URL) are present and correct; 0 fabricated coordinates/locations/marketing translations are published; the interactive business-location map and approved translations appear once supplied; 0 Adagio About content remains.
- **SC-007 — SEO correctness**: 100% of indexable localized pages emit a self-referencing canonical and language alternates for all four locales plus the agreed `x-default`; the sitemap contains 0 Collections/private/inactive/draft/non-public URLs and includes all active localized product/category/public URLs; backend content changes become visible within the documented 300-second fallback or on-demand revalidation when the webhook is received; 0 legacy Adagio SEO references remain.
- **SC-008 — Non-regression**: 100% of existing automated tests relevant to non-collection behavior continue to pass, and all exercised non-collection customer flows (auth, cart, wishlist per resolved policy, orders/payment result, profile, blog, audio, gallery, contact/static pages) complete without regression after implementation; existing business logic produces identical results on unchanged inputs.
- **SC-009 — Accessibility baseline**: 0 critical automated accessibility violations and 0 keyboard traps on primary templates in both themes, both directions, and all four locales; theme/language controls are operable by keyboard and screen reader with localized names.
- **SC-010 — Catalog discovery success**: Test users can locate a product from the localized catalog using search/filter/ordering/pagination and open its detail page within the catalog flow on desktop and mobile without encountering untranslated UI, Collections surfaces, or international delivery claims.
- **SC-011 — Commercial scope compliance**: 100% of inspected templates contain 0 international checkout/shipping/payment/tax controls or delivery promises, 0 new payment methods, 0 new pricing/currency conversion logic, and 0 B2B/wholesale/MOQ/account-approval/quote workflows; online purchase flow remains the existing domestic backend-supported process.
- **SC-012 — Existing feature preservation**: 100% of documented existing non-collection features are accounted for and retain their behavior; 0 existing features are removed solely due to rebranding; 0 unbacked features present fabricated API success/behavior.
- **SC-013 — Theme color system compliance**: 100% of required semantic token roles (page backgrounds, surfaces, primary/secondary text, borders, primary/secondary actions, links, interactive states) are defined separately for Light and Dark themes from the approved brand palette once UQ-017 mapping is approved, with 0 simple color inversions; 100% of checked text and UI components pass WCAG 2.1 AA contrast in both themes; 0 theme-switching regressions occur in RTL/LTR or localized layouts.

## Assumptions

- **A-001 (URL locale convention)**: The confirmed locale-prefix convention (`fa` unprefixed; `/en`, `/ar`, `/ru` prefixed) is assumed to apply consistently to all public localized routes, including home, categories, product detail, About, and retained content pages, while internal API routes remain unprefixed. Product URLs are confirmed explicitly; extension to every other route requires confirmation.
- **A-002 (Locale selection)**: The URL determines the active locale. No automatic redirect based on browser `Accept-Language` is assumed; root/unprefixed URLs default to Persian, and visitors switch locale explicitly via the language switcher.
- **A-003 (hreflang policy)**: The language alternate set is assumed to be `fa`, `en`, `ar`, `ru`, with `x-default` pointing to the default Persian URL, unless product/SEO owner specifies otherwise (UQ-012).
- **A-004 (Theme default)**: When no stored theme preference exists, the site is assumed to follow the visitor's system color-scheme preference with a light fallback (or another agreed default); persistence uses client-accessible browser storage/cookie subject to technical feasibility.
- **A-005 (Existing non-collection scope)**: All listed existing non-collection capabilities (authentication, cart, wishlist, orders/checkout/payment result, profile, blog, audio, gallery, footer badges, contact, newsletter, terms, order guide, reviews where surfaced) are retained for rebranding/localization/theme/responsive preservation unless explicitly excluded. Operational gaps for features without documented backend endpoints or language support remain tracked as open decisions (UQ-005/UQ-009/UQ-010).
- **A-006 (Shared slugs)**: Because the backend exposes a single `slug` for products and categories with no localized slug field, non-Persian product/category URLs are assumed to reuse the same backend slug under the locale prefix. Blog post localization/language-specific slug behavior requires confirmation (UQ-011).
- **A-007 (No client-side translation)**: The frontend displays backend dynamic content as supplied; if a translation is missing, it must not invent or machine-translate content. The exact fallback behavior is pending UQ-008/UQ-009.
- **A-008 (Architecture reuse)**: Existing same-origin proxy, React Query/service/hook patterns, server-side catalog fetching/caching, and SEO revalidation are assumed to be extended rather than replaced; any replacement requires a concrete technical reason and approval.
- **A-009 (Backend-only catalog/pricing)**: Existing static/mock product data in the repository is not a source of truth for the transformed catalog or prices; live products, translations, prices, and stock come from the backend only.
- **A-010 (Collections data ignored)**: Collection fields embedded in product responses are treated as non-authoritative/ignored for the transformed UI, and no collection route or filter is required.
- **A-011 (Currency not yet actionable)**: Existing hardcoded Toman/Persian-digit formatting is legacy behavior and must not be carried forward as a currency assumption; final currency formatting is blocked on UQ-003.
- **A-012 (About Us partial readiness)**: Persian About copy and statistics are approved; location/coordinates, map provider/fallback behavior, and non-Persian translations are pending and must not be fabricated.
- **A-013 (Map behavior)**: The interactive map will be provided by an approved map provider/embed once location data exists, with an accessible non-map fallback; provider choice, privacy/consent details, and fallback policy are pending (UQ-006).
- **A-014 (Existing environment/secrets)**: Existing environment variables and server-only secrets (`SEO_REVALIDATE_SECRET`, backend base URL, canonical site URL) remain server-side and unchanged during this phase; no `.env` changes are made.
- **A-015 (Domestic purchase availability)**: Purchasing remains available only through the existing backend-supported domestic market flow; international browsing does not imply international purchasing, shipping, payment, or tax support.
- **A-016 (Unbacked static features)**: Existing static forms/pages such as contact and newsletter have no documented backend endpoint; they are assumed to remain present only with approved content/handling and must not claim API-backed success until an approved backend contract exists.
- **A-017 (Brand palette approved; mapping pending)**: The complete eight-color brand palette (including Black `#000000`, UQ-016 resolved) is approved as brand constraints available in both themes. The candidate Light/Dark semantic color-role mapping and its proposed derived alpha tokens are not assumed to be final and require explicit evaluation/visual consistency approval (UQ-017).

## Dependencies

- **D-001 — Currency/backend contract**: Product owner/backend must define the currency identity/format/scale (and whether multi-currency is required) and expose or confirm how the frontend knows the associated currency for each backend price (UQ-003).
- **D-002 — Translation/content supply**: Backend/content team must provide complete, approved product/category/content translations for all four locales or define fallback behavior, including translated product specifications/media metadata if required (UQ-008/UQ-009).
- **D-003 — About Us business inputs**: Business owner must provide exact business address/latitude-longitude (or place/map URL), preferred map provider/embed, access/privacy constraints, fallback behavior, and approved `en`/`ar`/`ru` translations of the About content (UQ-006/UQ-007).
- **D-004 — Backend capability clarifications**: Backend team must clarify wishlist guest/auth behavior, sitemap pagination/language behavior, payment callback localized routing, error message localization, missing security annotations for bot/Torob endpoints, structured data/site schema contents, and support for preserved features lacking documented endpoints/language parameters (UQ-005/UQ-009/UQ-010).
- **D-005 — SEO domain and backend SEO content**: Product owner must confirm production origin(s) (`https://jolfa-coffee.com` vs environment config), hreflang/indexing policy, and approved domestic-only messaging; backend must ensure Jolfa Coffee `meta_tag`, `json_ld`, `breadcrumb_ld`, and `site-schema` content/URLs/currency are correct and localized (UQ-012/UQ-015).
- **D-006 — Remaining product/content decisions**: Product owner must confirm retained-feature handling details, slug/blog-language/unsupported-locale URL policy, SEO alternates/indexability, approved brand/contact/legal content, and approved domestic-only messaging before planning/implementation (UQ-005/UQ-011/UQ-012/UQ-014/UQ-015). Wholesale/B2B and international commerce are no longer open scope decisions: both are explicitly excluded.
- **D-007 — Brand and legal content**: Product owner must supply/approve Jolfa Coffee brand assets/guidelines beyond the approved palette (logo variants, typography, favicon/OG assets), official contact/legal/business details, and policy page content (UQ-014).
- **D-008 — Existing SEO revalidation environment**: Backend must call the secured `/api/revalidate` endpoint after commits for documented content events with `SEO_REVALIDATE_SECRET` configured server-side; failure retry/backoff and 300-second fallback behavior must remain in place per `docs/seo-revalidation.md`.
- **D-009 — Brand color system decisions**: Product owner/design authority must review and approve the proposed Light/Dark semantic color-role mapping, including the proposed derived alpha tokens (`border-subtle`, disabled surface/text/border, scrim), after WCAG contrast and visual consistency validation (UQ-017) before final tokens are locked. Black `#000000` is confirmed (UQ-016 resolved).

## Unresolved Questions and Decisions

The following decisions are recorded for product-owner/backend resolution. Decisions resolved by the current product brief are retained with their resolution; all remaining items require clarification before implementation where they affect scope or acceptance criteria.

1. **UQ-001 — Wholesale/B2B scope (Resolved — out of scope)**: The initial release does not implement B2B-specific pricing or purchasing workflows, tiered/volume pricing, minimum order quantities, wholesale account approval, RFQs/quotes, or net terms. "International" means international brand discovery and catalog browsing, not international commerce.
2. **UQ-002 — International commerce scope (Resolved — out of scope)**: International visitors can discover and browse the catalog; online purchasing is limited to the existing domestic market/current backend-supported process. International checkout, shipping, payment methods, tax calculations, and delivery promises are excluded (see CS-001–CS-004, SX-010).
3. **UQ-003 — Currency contract and formatting**: Which currency does the backend's computed local-currency integer represent, what scale/decimals/symbol and locale formatting are expected, and will the backend expose currency metadata? Is a single backend-returned currency acceptable or is multi-currency/per-market currency required? Final display behavior must not invent a currency label.
4. **UQ-004 — Null/unavailable price behavior**: When `ProductVariant.price` is null because no exchange rate is available, what should the catalog/product page show, and should add-to-cart/purchase be blocked? Confirm whether backend will normalize `CartItem.compare_price` (string) versus `ProductVariant.compare_price` (nullable integer).
5. **UQ-005 — Handling of retained features lacking documented support**: Retention of all existing non-collection features is confirmed; remaining questions are how to handle features with missing/ambiguous backend support or language parameters — product reviews UI (no current surface identified), footer badges usage/auth, contact page content, newsletter form (no documented endpoint; current UI shows local success toast), and backend error display. Do not fabricate capabilities.
6. **UQ-006 — About location and map**: Provide the exact business address/latitude-longitude (or place/map URL), map provider/embed, privacy/consent behavior, accessibility fallback, and API-key ownership. Until supplied, no map location or pin may be fabricated; the About page must show the approved content without a fake map.
7. **UQ-007 — About translations and fallback**: Who will provide approved `en`, `ar`, and `ru` translations of the About Us story/statistic labels, and what should non-Persian About pages show until translations are approved (approved Persian fallback with notice, untranslated sections hidden, or page pending/noindex)? Marketing translations must not be invented.
8. **UQ-008 — Product specifications, media metadata, and translation fallback**: Which backend field(s) represent product specifications (the API has description/short description and variant attributes only), which variant/image/category/meta fields are translated, and what is the fallback when a requested translation is missing?
9. **UQ-009 — Localization gaps and backend errors**: How should the frontend handle dynamic backend strings on endpoints without `lang` (orders/order items, addresses/provinces/cities, gateways, footer badges, audios, gallery, site schema, product/category sitemaps) and backend `ErrorResponse.detail` messages that have no documented locale handling? Should frontend localize only its own static UI and display backend business values/errors verbatim, or will backend add `lang` support?
10. **UQ-010 — Wishlist authentication policy**: `docs/backend.yaml` requires `cookieAuth` for all wishlist endpoints, whereas the existing architecture documentation describes guest wishlist behavior. Which behavior is correct for the transformed site (guest wishlist via cookie, or member-only wishlist)?
11. **UQ-011 — Slug, blog-language, and unsupported-locale URL policy**: Confirm product/category slugs are shared across locale URLs (no localized slugs exist). Define how blog posts with `language` and language-specific slugs map across locales, and whether an unsupported locale prefix returns not-found or redirects.
12. **UQ-012 — SEO origin, alternates, and indexability**: Confirm canonical production origin (`https://jolfa-coffee.com` and environment configuration), `x-default` target, indexability of locale pages before translations are complete, and whether sitemap post entries include only each post's declared language or alternate locale URLs. Confirm backend `meta_tag`, `json_ld`, `breadcrumb_ld`, and `site-schema` will be Jolfa-branded, localized, and currency-consistent.
13. **UQ-013 — Localized payment callback routing**: The backend callback redirects to unprefixed frontend paths (`/orders/{token}/result?status=...`, `/orders/result?status=error`). Should these remain compatibility entry points that recover the user's locale, or will backend redirect to localized paths? How should non-Persian payment result pages preserve locale?
14. **UQ-014 — Brand, contact, and legal inputs**: Provide/approve Jolfa Coffee logo variants, typography, favicon/OG assets, official contact details, legal/business name, privacy/terms/order-guide content, and organization details for structured data; the approved brand color palette is documented separately under DS-001. Existing repository assets (including untracked `public/jolfa-coffe/` images) are not documented as approved brand guidelines.
15. **UQ-015 — Approved domestic-only purchasing communication**: What approved, localized wording should communicate that online purchasing is limited to the existing domestic market without advertising or implying international delivery? Until approved, UI/metadata/structured data must not invent shipping/delivery claims or legacy contact/delivery text.
16. **UQ-016 — Incomplete "black" brand color value (Resolved)**: Confirmed that `0000` means `#000000`; Black `#000000` is approved and added to the complete eight-color brand palette. All palette references now use `#000000`; no incomplete value remains.
17. **UQ-017 — Light/Dark semantic color-role mapping (Open — proposal pending approval)**: Review and approve the candidate mapping in **Proposed Light/Dark Semantic Color-Token Mapping (Pending UQ-017 Approval)** — covering page backgrounds, surfaces, elevated surfaces, primary/secondary text, borders/dividers, primary/secondary actions, links, interactive states (hover/active/focus/disabled/visited), feedback states, and components (navigation, product cards, forms, dialogs, footer). The proposal includes WCAG 2.1 AA contrast evaluation and failing-combination restrictions, plus proposed derived alpha tokens (`border-subtle`, disabled tokens, scrim) requiring approval. UQ-017 remains unresolved and MUST NOT be marked resolved until explicitly approved.

## Technical Risks

- **R-001 — Currency contract gap (High)**: No currency metadata exists in the OpenAPI contract, while the confirmed requirement mandates correct associated-currency display and prohibits assuming a single global currency; existing frontend code hardcodes "تومان". This blocks price acceptance criteria, structured-data price correctness, and multi-currency planning until UQ-003 is resolved.
- **R-002 — Domestic-only commerce vs international positioning (High)**: International visitors are invited to discover/browse, but purchasing is domestic-only and the backend has no international shipping/checkout/tax/payment contract. UI, SEO, and localized copy must avoid implying international delivery; unresolved wording (UQ-015) and missing backend capabilities must not be filled with assumptions.
- **R-003 — Incomplete backend localization coverage (High)**: Many endpoints (orders, order items, addresses, provinces/cities, gateways, footer badges, audios, gallery, site schema, product/category sitemaps, errors) do not accept `lang`. Mixed-language account/checkout pages, error messages, or SEO sitemap data may result unless backend support or explicit display rules are agreed (UQ-009).
- **R-004 — Payment callback loses locale (Medium-High)**: Backend redirects to unprefixed `/orders/...` result routes with no locale. Locale-prefixed routing could drop users into Persian or break callbacks unless compatibility/redirect behavior is designed and verified (UQ-013).
- **R-005 — Existing frontend legacy coupling (Medium-High)**: Current code hardcodes Persian/RTL, dark-only colors, Adagio metadata/domain/site name/contact content, Toman formatting, Persian error fallback, and legacy Collections routes/links and recommendation code. Missing one surface risks mixed-brand, mixed-language, wrong-direction, or collection leakage.
- **R-006 — Cache and revalidation complexity across locales (Medium)**: Existing catalog fetch cache keys/tags and SEO revalidation paths are written for a Persian-only surface. Multilingual variants require locale-aware cache keys/tags/path invalidation for all four locales while preserving the 300-second fallback and `docs/seo-revalidation.md` security contract; sitemap pagination mismatch adds parsing risk.
- **R-007 — Backend contract ambiguities (Medium)**: OpenAPI omits `servers`, security on bot endpoints, CSRF header details, response schema for payment redirect URL, opaque `audio`/`json_ld`/`breadcrumb_ld`/`SiteSchema` shapes, validation error maps, and several error responses. Assuming undocumented shapes risks runtime failures or invented behavior.
- **R-008 — Wishlist authentication mismatch (Medium)**: Existing architecture documentation and OpenAPI disagree on guest wishlist support; implementing either behavior without verification risks broken wishlist UX/security regressions (UQ-010).
- **R-009 — SEO/content rebrand dependency (Medium)**: Backend `meta_tag`, `json_ld`, `breadcrumb_ld`, and `site-schema` may still contain legacy Adagio data or lack currency/localized URLs; frontend-only changes cannot guarantee clean multilingual SEO until backend content is updated and production origin is confirmed (D-005/UQ-012).
- **R-010 — About page blockers (Medium)**: Missing map/location/coordinates/provider and approved translations leave confirmed About requirements partially unimplemented; using a fake location, fake map, or machine-translated marketing copy would violate explicit constraints (UQ-006/UQ-007).
- **R-011 — RTL/LTR and theme visual regression risk (Medium)**: Adding Light and Dark themes with separate semantic color tokens and four locales (including RTL Arabic/Persian and longer Russian strings) to a formerly dark-only Persian layout requires systematic visual/accessibility regression coverage across all templates and states; directional icons/spacing, mixed-direction values, and theme switching without layout breakage are common failure points.
- **R-012 — Third-party map dependency (Low-Medium)**: Map provider availability, consent/privacy, performance, RTL labels, and graceful fallback are not yet defined and could affect About page usability and SEO (UQ-006).
- **R-013 — Preserved features with missing backend/content support (Medium)**: Contact page, newsletter form, footer badges, reviews UI, and static legal/order-guide pages lack either documented endpoints or approved Jolfa content. Keeping them without a clear rule risks fabricated success/API behavior, legacy Adagio contact leakage, or unintended feature removal (UQ-005/UQ-014).
- **R-014 — Open decisions before planning (Medium)**: Several acceptance criteria depend on unresolved product-owner/backend inputs (currency, translations/about inputs, SEO origin/policies, preserved-feature handling, domestic-only messaging, and Light/Dark semantic color-role mapping). Starting implementation before resolving these would violate the constitution's stop-and-clarify rule.
- **R-015 — Brand palette and theme token risk (Medium)**: The same approved eight-color palette must serve both themes through separate semantic roles; naive color inversion, hardcoded legacy dark-only colors, or unverified mappings can fail WCAG contrast and break brand consistency. The candidate Light/Dark mapping and proposed derived alpha tokens are not yet approved (UQ-017), so primary/reference tokens must not be locked or implemented as final until product-owner/design approval; approval must explicitly cover the derived neutral proposals (`border-subtle`, disabled states, scrim).
