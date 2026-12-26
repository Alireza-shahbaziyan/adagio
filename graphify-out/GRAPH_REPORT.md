# Graph Report - online-shop  (2026-12-26)

## Corpus Check
- 343 files · ~207,620 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1723 nodes · 4509 edges · 107 communities (90 shown, 17 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2b6dbaba`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Auth & Cart Flow|Auth & Cart Flow]]
- [[_COMMUNITY_Adagio Brand & Config|Adagio Brand & Config]]
- [[_COMMUNITY_API Backend Routes|API Backend Routes]]
- [[_COMMUNITY_Tech Stack & Providers|Tech Stack & Providers]]
- [[_COMMUNITY_Font Licenses|Font Licenses]]
- [[_COMMUNITY_Brand Design Inspiration|Brand Design Inspiration]]
- [[_COMMUNITY_Navigation & Bootstrap|Navigation & Bootstrap]]
- [[_COMMUNITY_Membership Gating|Membership Gating]]
- [[_COMMUNITY_Docker Deployment|Docker Deployment]]
- [[_COMMUNITY_Brand Visual Assets|Brand Visual Assets]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 50|Community 50]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]
- [[_COMMUNITY_Community 53|Community 53]]
- [[_COMMUNITY_Community 54|Community 54]]
- [[_COMMUNITY_Community 55|Community 55]]
- [[_COMMUNITY_Community 56|Community 56]]
- [[_COMMUNITY_Community 57|Community 57]]
- [[_COMMUNITY_Community 58|Community 58]]
- [[_COMMUNITY_Community 59|Community 59]]
- [[_COMMUNITY_Community 60|Community 60]]
- [[_COMMUNITY_Community 61|Community 61]]
- [[_COMMUNITY_Community 62|Community 62]]
- [[_COMMUNITY_Community 63|Community 63]]
- [[_COMMUNITY_Community 64|Community 64]]
- [[_COMMUNITY_Community 65|Community 65]]
- [[_COMMUNITY_Community 66|Community 66]]
- [[_COMMUNITY_Community 67|Community 67]]
- [[_COMMUNITY_Community 68|Community 68]]
- [[_COMMUNITY_Community 69|Community 69]]
- [[_COMMUNITY_Community 70|Community 70]]
- [[_COMMUNITY_Community 71|Community 71]]
- [[_COMMUNITY_Community 72|Community 72]]
- [[_COMMUNITY_Community 73|Community 73]]
- [[_COMMUNITY_Community 74|Community 74]]
- [[_COMMUNITY_Community 75|Community 75]]
- [[_COMMUNITY_Community 76|Community 76]]
- [[_COMMUNITY_Community 77|Community 77]]
- [[_COMMUNITY_Community 78|Community 78]]
- [[_COMMUNITY_Community 83|Community 83]]
- [[_COMMUNITY_Community 87|Community 87]]
- [[_COMMUNITY_Community 90|Community 90]]
- [[_COMMUNITY_Community 92|Community 92]]
- [[_COMMUNITY_Community 101|Community 101]]
- [[_COMMUNITY_Community 105|Community 105]]
- [[_COMMUNITY_Community 110|Community 110]]
- [[_COMMUNITY_Community 111|Community 111]]
- [[_COMMUNITY_Community 126|Community 126]]
- [[_COMMUNITY_Community 133|Community 133]]
- [[_COMMUNITY_Community 134|Community 134]]
- [[_COMMUNITY_Community 138|Community 138]]
- [[_COMMUNITY_Community 144|Community 144]]
- [[_COMMUNITY_Community 168|Community 168]]
- [[_COMMUNITY_Community 171|Community 171]]
- [[_COMMUNITY_Community 172|Community 172]]
- [[_COMMUNITY_Community 173|Community 173]]
- [[_COMMUNITY_Community 175|Community 175]]
- [[_COMMUNITY_Community 177|Community 177]]
- [[_COMMUNITY_Community 188|Community 188]]
- [[_COMMUNITY_Community 190|Community 190]]
- [[_COMMUNITY_Community 194|Community 194]]
- [[_COMMUNITY_Community 199|Community 199]]
- [[_COMMUNITY_Community 206|Community 206]]
- [[_COMMUNITY_Community 212|Community 212]]
- [[_COMMUNITY_Community 217|Community 217]]
- [[_COMMUNITY_Community 218|Community 218]]

## God Nodes (most connected - your core abstractions)
1. `useI18n()` - 187 edges
2. `cn()` - 114 edges
3. `getTranslator()` - 77 edges
4. `isLocale()` - 69 edges
5. `Locale` - 63 edges
6. `apiFallback()` - 62 edges
7. `apiRequest()` - 40 edges
8. `useAppState()` - 39 edges
9. `forwardSetCookie()` - 39 edges
10. `getMessages()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `OrderResultClient()` --calls--> `formatDate()`  [INFERRED]
  app/[locale]/orders/[token]/result/OrderResultClient.tsx → components/blog/formatDate.ts
- `AddressCard()` --calls--> `useI18n()`  [EXTRACTED]
  components/Addresses/AddressCard.tsx → lib/i18n/client.tsx
- `OtpForm()` --calls--> `formatNumber()`  [INFERRED]
  components/Auth/OtpForm.tsx → lib/i18n/format.ts
- `StatusFilters()` --calls--> `useI18n()`  [EXTRACTED]
  components/Orders/OrdersContent.tsx → lib/i18n/client.tsx
- `renderQuickAdd()` --calls--> `getMessages()`  [EXTRACTED]
  components/ProductCard/QuickAddToCart.test.tsx → lib/i18n/messages/index.ts

## Import Cycles
- 1-file cycle: `components/ui/button.tsx -> components/ui/button.tsx`
- 1-file cycle: `components/ui/input.tsx -> components/ui/input.tsx`
- 1-file cycle: `components/ui/dialog.tsx -> components/ui/dialog.tsx`
- 1-file cycle: `components/ui/separator.tsx -> components/ui/separator.tsx`
- 1-file cycle: `components/ui/popover.tsx -> components/ui/popover.tsx`

## Communities (107 total, 17 thin omitted)

### Community 0 - "Auth & Cart Flow"
Cohesion: 0.05
Nodes (71): allowedBackendOrigin(), GET(), GET(), DELETE(), PUT(), POST(), GET(), safeFetch() (+63 more)

### Community 1 - "Adagio Brand & Config"
Cohesion: 0.06
Nodes (58): CartPage(), generateMetadata(), PageProps, LoginLayout(), generateMetadata(), LoginPage(), PageProps, generateMetadata() (+50 more)

### Community 2 - "API Backend Routes"
Cohesion: 0.10
Nodes (39): BlogPostPage(), generateMetadata(), PageProps, resolvePostLocale(), getAuthorAvatar(), getAuthorName(), BLOCKED_TAGS, sanitizeBlogHtml() (+31 more)

### Community 3 - "Tech Stack & Providers"
Cohesion: 0.04
Nodes (46): dependencies, @base-ui/react, class-variance-authority, clsx, cmdk, @hookform/resolvers, lucide-react, motion (+38 more)

### Community 4 - "Font Licenses"
Cohesion: 0.08
Nodes (30): BlogPostCard(), FeaturedPostHero(), formatDate(), toDateTimeAttribute(), PopularPostItem(), amount(), count(), t (+22 more)

### Community 5 - "Brand Design Inspiration"
Cohesion: 0.05
Nodes (38): Dependencies & Execution Order, Implementation for US1, Implementation for US2, Implementation for US3, Implementation for US4, Implementation for US5, Implementation for US6, Implementation for US7 (+30 more)

### Community 6 - "Navigation & Bootstrap"
Cohesion: 0.11
Nodes (20): AboutPage(), generateMetadata(), PageProps, resolveLocale(), ContactPage(), generateMetadata(), PageProps, resolveLocale() (+12 more)

### Community 7 - "Membership Gating"
Cohesion: 0.06
Nodes (32): Animations, Assistant, Assistant, Assistant, Assistant, Assistant, Best Sellers, Brand Identity (+24 more)

### Community 8 - "Docker Deployment"
Cohesion: 0.07
Nodes (29): 1. Next.js App Router, React, TypeScript, Tailwind CSS, 2. BFF proxy pattern and same-origin Route Handlers, 3. Direct Server Component fetching for public catalog data, 4. TanStack React Query and centralized query keys, 5. Domain-based `types`, `lib`, `hooks`, `services`, `components` organization, 6. Authentication, guest/member access, and cookie forwarding, 7. Cart, checkout, orders, payments, invoices, payment callbacks, 8. Data normalization at domain boundaries (+21 more)

### Community 9 - "Brand Visual Assets"
Cohesion: 0.14
Nodes (18): RatingInput(), STARS, ReviewFieldErrors, ReviewProductField(), Field(), FieldContent(), FieldDescription(), FieldError() (+10 more)

### Community 10 - "Community 10"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "Community 11"
Cohesion: 0.18
Nodes (14): PickedProduct, ProductPicker(), reviewApiFieldErrors(), reviewApiMessage(), Translate, ReviewForm(), ModalValues, ReviewFormModal() (+6 more)

### Community 12 - "Community 12"
Cohesion: 0.22
Nodes (13): REVIEW_QUERY_KEYS, useContentReviews(), usePostReviews(), useProductReviews(), createReview(), deleteReview(), filtersToQuery(), getProductReviews() (+5 more)

### Community 13 - "Community 13"
Cohesion: 0.21
Nodes (11): ar, en, fa, homeAr, homeEn, homeFa, HomeMessageKey, homeRu (+3 more)

### Community 14 - "Community 14"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 15 - "Community 15"
Cohesion: 0.16
Nodes (11): generateMetadata(), LocaleLayout(), withI18n(), motionState, renderOverlay(), WAIT, renderDetail(), renderCarousel() (+3 more)

### Community 16 - "Community 16"
Cohesion: 0.17
Nodes (14): ReviewListItem(), ReviewsSection(), useDeleteReview(), approvedReviews(), buildReviewSchema(), buildReviewWritePayload(), findOwnReview(), reviewCommentRule() (+6 more)

### Community 17 - "Community 17"
Cohesion: 0.19
Nodes (13): buildRevalidationPlan(), detailPath(), getProvidedSecret(), legacyDetailPath(), listPath(), localizedAllPaths(), Payload, payloadSchema (+5 more)

### Community 18 - "Community 18"
Cohesion: 0.23
Nodes (13): generateMetadata(), HomePage(), PageProps, safeCategories(), safeProducts(), HomeTrustBar(), HomeAssets, optionalPublicFile() (+5 more)

### Community 19 - "Community 19"
Cohesion: 0.22
Nodes (9): generateMetadata(), ProductPage(), Props, resolveLocale(), createProductPageNodes(), productPath(), getProductBySlug(), getRecommendedProducts() (+1 more)

### Community 20 - "Community 20"
Cohesion: 0.13
Nodes (15): 10. Accessibility baseline (AC-010), 1. Brand, locale routes, direction (AC-001, AC-004, AC-012), 2. Localized catalog & categories (AC-002, AC-004, AC-006, AC-011), 3. Product detail & pricing integrity (AC-003, AC-009), 4. Localization, language switcher, RTL/LTR (AC-001, AC-004, AC-010), 5. Theme system (AC-005, AC-010), 6. Responsive coverage (AC-006), 7. About Us (AC-007; blocked parts UQ-006/UQ-007) (+7 more)

### Community 21 - "Community 21"
Cohesion: 0.14
Nodes (5): membership, MockOptions, ResizeObserverStub, t, WAIT

### Community 22 - "Community 22"
Cohesion: 0.36
Nodes (10): ImageCropper(), ImageCropperProps, clamp(), clampCrop(), clampOffset(), coverScale(), createCroppedImage(), cropSourceRect() (+2 more)

### Community 23 - "Community 23"
Cohesion: 0.17
Nodes (12): 10. Pages and content, 11. SEO and caching, 12. Media and configuration, 13. Known unresolved dependencies, 1. Overview, 2. Technology stack, 4. Design system and themes, 6. State management (+4 more)

### Community 24 - "Community 24"
Cohesion: 0.17
Nodes (12): جلفا کافی — معماری پروژه, ۱. نمای کلی, ۱۰. صفحات, ۱۱. SEO و کش, ۱۲. رسانه و پیکربندی, ۱۳. وابستگی‌های باز, ۲. پشته فناوری, ۴. سیستم طراحی و تم (+4 more)

### Community 25 - "Community 25"
Cohesion: 0.17
Nodes (3): FetchCall, t, WAIT

### Community 26 - "Community 26"
Cohesion: 0.23
Nodes (6): JsonLdValue, asNode(), collectOnlyIdReferences(), expectReferencesResolve(), postFixture, productFixture

### Community 27 - "Community 27"
Cohesion: 0.17
Nodes (12): Assumptions, Clarifications, Commercial Scope Decision (Confirmed), Dependencies, Feature Specification: Jolfa Coffee Multilingual International Storefront, Goals, Measurable Outcomes, Product Overview and Goals (+4 more)

### Community 28 - "Community 28"
Cohesion: 0.25
Nodes (3): 3. Relationships and invariants, 4. Validation rules for future tasks, Data Model: Jolfa Coffee Storefront

### Community 29 - "Community 29"
Cohesion: 0.18
Nodes (11): 2. Decision records, D10 — Documentation and legacy cleanup, D1 — Locale routing strategy (no new dependency), D2 — Translation catalog and ownership, D3 — Theme token implementation (approved mapping fixed), D4 — Catalog/API localization and cache/revalidation, D5 — Route migration, legacy URLs, and Collections removal, D6 — Existing commerce/auth preservation and currency handling (+3 more)

### Community 30 - "Community 30"
Cohesion: 0.18
Nodes (11): About Us Requirements, Acceptance Criteria, Commercial Scope Requirements, Existing Feature Preservation Requirements, Functional Requirements, Key Entities _(include if feature involves data)_, Multilingual Requirements, Non-Functional Requirements (+3 more)

### Community 31 - "Community 31"
Cohesion: 0.18
Nodes (10): Review, ReviewFilters, ReviewPatchPayload, ReviewPost, ReviewProduct, ReviewsResponse, ReviewStatus, ReviewTarget (+2 more)

### Community 32 - "Community 32"
Cohesion: 0.31
Nodes (7): GET(), CategoryImage(), formatTime(), ProductAudioTeaser(), BRAND_PALETTE, withBrandAlpha(), useTheme()

### Community 33 - "Community 33"
Cohesion: 0.20
Nodes (4): messages, { mutateMock, mutationState, refreshMock }, renderQuickAdd(), ResizeObserverStub

### Community 34 - "Community 34"
Cohesion: 0.33
Nodes (9): LOCALE_CONFIG, config, isPaymentResultPath(), isSkippedPath(), LEGACY_REDIRECTS, legacyCanonicalPath(), middleware(), redirectTo() (+1 more)

### Community 35 - "Community 35"
Cohesion: 0.20
Nodes (10): 1. Frontend-owned entities, AboutContent, BrandColorPalette, Locale, LocalizedRoute, MessageCatalog, Route/SEO content entities (backend-verified), SemanticColorToken (+2 more)

### Community 36 - "Community 36"
Cohesion: 0.20
Nodes (10): Authentication and Session Constraints (Verified), Backend Integration Constraints, Catalog, Search, Filtering, Pagination, and Category Constraints (Verified), Error and Validation Contract (Verified), Existing Frontend Architecture Constraints (Verified in Repository), Existing Non-Collection Feature Inventory (Verified in Repository), Localization Mechanism (Verified), Media and Image Constraints (Verified) (+2 more)

### Community 37 - "Community 37"
Cohesion: 0.20
Nodes (10): Edge Cases, User Scenarios & Testing _(mandatory)_, User Story 1 - Multilingual product catalog discovery (Priority: P1), User Story 2 - Product detail, variants, and backend-driven pricing (Priority: P1), User Story 3 - Language switching and complete UI localization (Priority: P1), User Story 4 - Light and dark theme with persistent preference (Priority: P2), User Story 5 - Responsive experience on every page (Priority: P2), User Story 6 - About Us trust page (Priority: P2) (+2 more)

### Community 38 - "Community 38"
Cohesion: 0.10
Nodes (20): PRIVATE_PATHS, sitemap(), LOCALES, ABOUT_KEYS, SITE_URL, buildSitemap(), endpointUrl(), ENTITY_TAGS (+12 more)

### Community 39 - "Community 39"
Cohesion: 0.25
Nodes (5): Final implementation notes, Jolfa Coffee — Implementation Plan, Progress log, Resolved implementation decisions, Tasks

### Community 40 - "Community 40"
Cohesion: 0.22
Nodes (4): cropModule, FakeImage, t, WAIT

### Community 41 - "Community 41"
Cohesion: 0.47
Nodes (6): AvatarSelectionModal(), BUILT_IN_AVATARS, isBuiltInAvatar(), isUsableAvatarUrl(), presetForAvatar(), resolveAvatarUrl()

### Community 42 - "Community 42"
Cohesion: 0.22
Nodes (9): Backend and session requirements, Configuration, Deployment, Features, Jolfa Coffee — Storefront, Local development, Pricing, content and known limitations, Routes (+1 more)

### Community 43 - "Community 43"
Cohesion: 0.25
Nodes (3): membership, t, WAIT

### Community 44 - "Community 44"
Cohesion: 0.25
Nodes (7): Backend requirements, Backend sitemap endpoint contract, Cache tags, Endpoint, Frontend environment, Jolfa Coffee SEO revalidation contract, Payload

### Community 45 - "Community 45"
Cohesion: 0.25
Nodes (7): Content Quality, Feature Readiness, Notes, Requirement Completeness, Scope and Traceability Review, Specification Quality Checklist: Jolfa Coffee Multilingual International Storefront, Validation Results

### Community 46 - "Community 46"
Cohesion: 0.25
Nodes (8): 2. Backend-contract domain entities (normalized at boundaries), Auth / Address / User (preserved), Cart / CartItem, Category, Order / OrderItem / PaymentGateway, Product, ProductImage, ProductVariant

### Community 47 - "Community 47"
Cohesion: 0.29
Nodes (4): matchMediaMock, messages, scrollToMock, withI18n()

### Community 48 - "Community 48"
Cohesion: 0.29
Nodes (3): membership, t, WAIT

### Community 49 - "Community 49"
Cohesion: 0.29
Nodes (6): 1. Approved complete brand palette (8 colors), 2. Theme-specific semantic mapping (normative, exact), 3. Contrast/accessibility requirements, 4. Component and interaction contract, 5. Verification requirements, Contract: Jolfa Coffee Design System (Palette and Theme Tokens)

### Community 50 - "Community 50"
Cohesion: 0.29
Nodes (7): 1. Locale contract, 2. Canonical public route map, 3. Metadata and structured data contract, 4. Sitemap and robots contract, 5. Revalidation contract (`POST /api/revalidate`), 6. Performance/cache notes, Contract: Routes, Localization, and SEO

### Community 52 - "Community 52"
Cohesion: 0.33
Nodes (6): 1. Architecture invariants, 2. Endpoint usage and localization parameters, 3. Localization gaps (preserve constraints; no invented backend capabilities), 4. Preservation tests (future implementation), 5. Out-of-scope boundaries, Contract: Backend Integration

### Community 53 - "Community 53"
Cohesion: 0.33
Nodes (6): 1. Source-of-truth review and architecture baseline, 3. Open questions disposition summary, Research: Jolfa Coffee Storefront Rebrand, Reviewed sources, Source-code architecture findings (mandatory nine areas), Summary of `ARCHITECTURE.md` / `ARCHITECTURE.fa.md` vs current code

### Community 54 - "Community 54"
Cohesion: 0.33
Nodes (6): Brand Palette and Theme Color Token Requirements, Domain Requirement Details, Proposed Light/Dark Semantic Color-Token Mapping (Pending UQ-017 Approval), Responsive Design Requirements, SEO Requirements, Theme Requirements

### Community 55 - "Community 55"
Cohesion: 0.22
Nodes (9): AddressSection(), ORDER_STATUSES, OrdersInner(), StatusFilters(), ProfileView(), useMembership(), useAddresses(), useOrders() (+1 more)

### Community 56 - "Community 56"
Cohesion: 0.40
Nodes (5): middleware.ts, تنظیمات زبان و دیکشنری‌ها, قرارداد زبان Backend, مسیرهای عمومی, ۳. مسیرها و بین‌المللی‌سازی

### Community 57 - "Community 57"
Cohesion: 0.19
Nodes (10): LoginForm(), PhoneFormValues, DIGIT_KEYS, DigitKey, OtpForm(), OtpFormValues, useSendPhone(), savePhoneNumber() (+2 more)

### Community 58 - "Community 58"
Cohesion: 0.07
Nodes (38): LocaleError(), LocaleNotFound(), AddressList(), ArticleScrollButtons(), EmptyState(), Footer(), HomeFaq(), HomeNewsletter() (+30 more)

### Community 59 - "Community 59"
Cohesion: 0.20
Nodes (10): BlogPage(), generateMetadata(), PageProps, SectionHeader(), BlogListParams, decodeBlogSlug(), getBlogPosts(), getBlogPostsSafe() (+2 more)

### Community 60 - "Community 60"
Cohesion: 0.09
Nodes (23): ChevronDownIcon(), LanguageSwitcher(), Badge(), NavActionButton(), NavActionButtonProps, NavActionLink(), NavActionLinkProps, NavbarDesktopActions() (+15 more)

### Community 61 - "Community 61"
Cohesion: 0.60
Nodes (3): AddressCard(), Badge(), badgeVariants

### Community 63 - "Community 63"
Cohesion: 0.40
Nodes (4): compat, __dirname, eslintConfig, __filename

### Community 64 - "Community 64"
Cohesion: 0.50
Nodes (4): 3. Routing and localization, Backend localization contract, Locale configuration and dictionaries, Public routes

### Community 69 - "Community 69"
Cohesion: 0.67
Nodes (3): 5. Backend communication, BFF / same-origin proxy, Server-side public fetching

### Community 70 - "Community 70"
Cohesion: 0.67
Nodes (3): دریافت داده عمومی در سرور, پراکسی BFF هم‌مبدأ, ۵. ارتباط با Backend

### Community 72 - "Community 72"
Cohesion: 0.67
Nodes (3): Business Requirements, Target Users, Target Users and Business Requirements

### Community 73 - "Community 73"
Cohesion: 0.09
Nodes (24): OrderResultClient(), LoadingContext, LoadingContextType, LoadingProvider(), Harness(), nav, Probe(), useLoadingContext() (+16 more)

### Community 74 - "Community 74"
Cohesion: 0.06
Nodes (59): HomeProductCard(), ProductCard(), ProductCardDec(), QuickAddToCart(), findInitialVariant(), ProductDetail(), ProductMobileBar(), Recommended() (+51 more)

### Community 83 - "Community 83"
Cohesion: 0.27
Nodes (9): messages, TriggerToast(), Toast(), WishlistItemCard(), AppStateContext, AppStateContextValue, AppStateProvider(), useAppState() (+1 more)

### Community 87 - "Community 87"
Cohesion: 0.15
Nodes (10): AvatarCropModal(), CreateOrderVariables, WAIT, useUpdateAvatar(), useUpdateProfile(), queryKeys, getMe(), logout() (+2 more)

### Community 90 - "Community 90"
Cohesion: 0.22
Nodes (13): AddressNotice, CreateOrderModal(), CreateOrderModalProps, ACCEPTED_TYPES, ReviewConfirmDialog(), Button(), buttonVariants, Dialog() (+5 more)

### Community 92 - "Community 92"
Cohesion: 0.16
Nodes (16): AddressForm(), EMPTY_ADDRESS, AddressModal(), Mode, Select(), createAddress(), normalizeAddress(), RawAddress (+8 more)

### Community 101 - "Community 101"
Cohesion: 0.28
Nodes (11): apiRequest(), addOrderItem(), cancelOrder(), createOrders(), getOrder(), getOrders(), getPaymentGateways(), payOrder() (+3 more)

### Community 105 - "Community 105"
Cohesion: 0.60
Nodes (5): addCartItem(), getCart(), removeCartItem(), updateCartItem(), withLang()

### Community 110 - "Community 110"
Cohesion: 0.36
Nodes (6): CartView(), CartSection(), useCart(), useRemoveCartItem(), useUpdateCartItem(), formatCartTotal()

### Community 111 - "Community 111"
Cohesion: 0.14
Nodes (23): HomeHeader(), HomeHeaderCategory, HomeMobileMenu(), HomeMobileMenuProps, MobileMenu(), MobileMenuProps, Navbar(), MOBILE_EXTRA_LINKS (+15 more)

### Community 126 - "Community 126"
Cohesion: 0.23
Nodes (10): clientFallbackMessage(), ensureCsrfToken(), getCsrfTokenFromCookie(), isRecord(), messageFromDetail(), MUTATING_METHODS, normalizeError(), getCities() (+2 more)

### Community 133 - "Community 133"
Cohesion: 0.15
Nodes (14): Anton, dmSans, gofteh, Instrument_Serif, Inter, manrope, nastaliq, playfairDisplay (+6 more)

### Community 134 - "Community 134"
Cohesion: 0.16
Nodes (18): SelectShell(), StoreFilters(), getPageNumbers(), StorePagination(), buildProductsQuery(), buildStoreQuery(), CategoryListOptions, FeaturedFilter (+10 more)

### Community 138 - "Community 138"
Cohesion: 0.15
Nodes (26): CategoriesPage(), generateMetadata(), PageProps, resolveLocale(), CategoryPage(), generateMetadata(), PageProps, resolve() (+18 more)

### Community 144 - "Community 144"
Cohesion: 0.09
Nodes (36): HomeSectionHeading(), LoadingButton(), LoadingButtonProps, Command(), CommandDialog(), CommandEmpty(), CommandGroup(), CommandInput() (+28 more)

### Community 168 - "Community 168"
Cohesion: 0.50
Nodes (3): Address, AddressPayload, AddressResponse

### Community 171 - "Community 171"
Cohesion: 0.50
Nodes (3): logoutResponse, UpdateProfilePayload, User

### Community 175 - "Community 175"
Cohesion: 0.33
Nodes (5): CategoriesResponse, Category, CategoryDetail, CategoryList, CategoryMinimal

### Community 177 - "Community 177"
Cohesion: 0.15
Nodes (12): ApiError, CreateOrderRequest, Order, OrderAddress, OrderItem, OrderListItem, OrdersListResponse, OrderStatus (+4 more)

### Community 190 - "Community 190"
Cohesion: 0.40
Nodes (4): City, CityResponse, Province, ProvinceResponse

### Community 194 - "Community 194"
Cohesion: 0.29
Nodes (6): Post, PostAuthor, PostDetail, PostMedia, PostMetaTag, PostsResponse

### Community 199 - "Community 199"
Cohesion: 0.22
Nodes (8): Audio, Product, ProductImage, ProductMediaKind, ProductsResponse, ProductVariant, Size, SizeAttribute

### Community 212 - "Community 212"
Cohesion: 0.50
Nodes (3): Product, ProductMetaTag, ProductStatus

## Knowledge Gaps
- **557 isolated node(s):** `metadata`, `PageProps`, `PageProps`, `PageProps`, `PageProps` (+552 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `Community 144` to `Community 32`, `Adagio Brand & Config`, `Community 133`, `Community 134`, `Community 90`, `Brand Visual Assets`, `Community 74`, `Community 11`, `Community 111`, `Community 15`, `Community 58`, `Community 60`, `Community 61`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Why does `useI18n()` connect `Community 58` to `Adagio Brand & Config`, `Font Licenses`, `Navigation & Bootstrap`, `Community 134`, `Brand Visual Assets`, `Community 11`, `Community 12`, `Community 144`, `Community 16`, `Community 22`, `Community 32`, `Community 41`, `Community 55`, `Community 57`, `Community 60`, `Community 61`, `Community 73`, `Community 74`, `Community 83`, `Community 87`, `Community 90`, `Community 92`, `Community 105`, `Community 110`, `Community 111`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Why does `Locale` connect `Adagio Brand & Config` to `Auth & Cart Flow`, `API Backend Routes`, `Font Licenses`, `Community 133`, `Navigation & Bootstrap`, `Community 134`, `Community 138`, `Community 12`, `Community 13`, `Community 18`, `Community 19`, `Community 34`, `Community 38`, `Community 58`, `Community 59`, `Community 194`, `Community 74`, `Community 87`, `Community 105`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **What connects `metadata`, `PageProps`, `PageProps` to the rest of the system?**
  _557 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth & Cart Flow` be split into smaller, more focused modules?**
  _Cohesion score 0.052993375828021494 - nodes in this community are weakly interconnected._
- **Should `Adagio Brand & Config` be split into smaller, more focused modules?**
  _Cohesion score 0.06153846153846154 - nodes in this community are weakly interconnected._
- **Should `API Backend Routes` be split into smaller, more focused modules?**
  _Cohesion score 0.10083256244218317 - nodes in this community are weakly interconnected._