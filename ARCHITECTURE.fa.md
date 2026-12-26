# جلفا کافی — معماری پروژه

> نسخه انگلیسی: [ARCHITECTURE.md](./ARCHITECTURE.md)

## ۱. نمای کلی

این مخزن، فرانت‌اند و لایه BFF فروشگاه جلفا کافی با Next.js 15 App Router است. Backend جداگانه (DRF-style) مالک محصولات، قیمت‌ها، موجودی، سبد خرید، علاقه‌مندی‌ها، حساب‌ها، آدرس‌ها، سفارش‌ها، پرداخت‌ها، محتوای بلاگ و نظرات محصولات/نوشته‌ها و مدیریت (Moderation) آن‌هاست.

در جریان بازطراحی برند، الگوهای BFF، نشست، سبد خرید، سفارش و پرداخت حفظ شدند و هویت برند، مسیرها، چندزبانه‌سازی، تم و لایه نمایش جایگزین شدند. نسخه فعلی علاوه بر این شامل صفحه اصلی بازطراحی‌شده، افزودن سریع به سبد از کارت محصول، چیدمان جدید مجله و سیستم نظرات/کامنت‌هاست.

## ۲. پشته فناوری

- Next.js `15.5.20` (App Router)، React 19، TypeScript با `strict`
- Tailwind CSS v4، CSS Variables، shadcn/ui روی Base UI
- TanStack React Query v5 با Query Keyهای متمرکز
- react-hook-form + Zod
- انیمیشن/آیکون: Motion (Hero صفحه اصلی)، اسلایدر Coverflow با Swiper (نظرات)، آیکون‌های Phosphor و lucide-react
- صوت: `wavesurfer.js`
- تست‌ها: Vitest + jsdom + Testing Library (۴۰ فایل تست / ۱۸۷ تست موفق)

هیچ وابستگی جدیدی برای i18n یا Theme اضافه نشد.

## ۳. مسیرها و بین‌المللی‌سازی

### مسیرهای عمومی

تمام صفحات مشتری‌محور زیر `app/[locale]/**` قرار دارند و برای هر چهار زبان یک بار پیاده‌سازی شده‌اند:

- `/` (فارسی پیش‌فرض بدون پیشوند)، `/en`، `/ar`، `/ru`
- `/products`، `/products/[slug]`
- `/categories`، `/categories/[slug]`
- `/blog`، `/blog/[slug]`
- `/about`، `/contact-me`، `/order-guide`، `/terms`
- `/cart`، `/wishlist`، `/profile`، `/reviews`، `/login`، `/login/[phonenumber]`
- `/orders`، `/orders/[token]`، `/orders/result`، `/orders/[token]/result`

### middleware.ts

- زبان‌ها: `fa` (پیش‌فرض، بدون پیشوند، RTL)، `en` (LTR)، `ar` (RTL)، `ru` (LTR).
- `/fa/...` با 308 به مسیر بدون پیشوند redirect می‌شود.
- مسیرهای بدون پیشوند به‌صورت داخلی به `/fa/...` rewrite می‌شوند؛ URL مرورگر تمیز می‌ماند.
- `/en`، `/ar`، `/ru` عبور می‌کنند و کوکی غیرحساس `jolfa-locale` را ست می‌کنند.
- مسیرهای قدیمی `/store`, `/store/products/...`, `/store/categories/...`, `/store/cart`, `/store/wishlist`, `/store/orders/...` (شامل Aliasهای نتیجه پرداخت), `/store/order-guide`, `/product/:slug` به مسیرهای Canonical هدایت می‌شوند.
- پیشوندهای ناشناخته مانند `/de/products` به مسیر Catch-all زیر `[locale]` می‌روند و 404 محلی نمایش می‌دهند؛ هرگز صفحه معتبر فارسی برنمی‌گردانند.
- Callback پرداخت طبق قرارداد Backend بدون پیشوند زبان است. برای `/orders/{token}/result` و `/orders/result`، در صورت وجود کوکی `jolfa-locale` غیرفارسی، middleware کاربر را به همان زبان هدایت می‌کند؛ در غیر این صورت فارسی پیش‌فرض است. منطق تأیید پرداخت تغییر نکرده است.
- مسیرهای `/api/*`، `/_next/*`، `/og`، `/sitemap.xml`، `/robots.txt`، `/favicon.ico`، `/icon.svg`، `/apple-icon.png`، `/jolfa-coffe/*`، `/assets/*`، `/generated/*` و هر مسیری که آخرین بخش آن پسوند فایل داشته باشد از Locale Rewrite مستثنا هستند.

### تنظیمات زبان و دیکشنری‌ها

- `lib/i18n/config.ts`: تنظیمات هر زبان (`direction`, `urlPrefix`, `htmlLang`, `backendLang`, `ogLocale`, `nativeLabel`).
- `lib/i18n/messages/{fa,en,ar,ru}.ts`: دیکشنری‌های پایه و Typed با کلیدهای یکسان؛ TypeScript کامل بودن `en/ar/ru` را نسبت به کلیدهای `fa` بررسی می‌کند.
- `lib/i18n/messages/home/{fa,en,ar,ru}.ts`: دیکشنری‌های صفحه اصلی با تایپ `HomeMessageKey` که در `lib/i18n/messages/index.ts` با دیکشنری‌های پایه ادغام می‌شوند. تست دیکشنری‌ها یکسان بودن کلیدها و غیرخالی بودن مقادیر را در همه زبان‌ها بررسی می‌کند.
- `lib/i18n/routing.ts`: `stripLocalePrefix`, `localizedPath`, `switchLocalePath`.
- `lib/i18n/client.tsx`: `LocaleProvider` و `useI18n()` شامل `locale`, `direction`, `messages`, `t`, `href`, `formatNumber`, `formatDate`.
- `lib/i18n/server.ts`: ترجمه در Server Componentها.
- `app/[locale]/layout.tsx` ریشه سند است و `lang`/`dir`، فونت‌های لوکال و Google (Self-host در Build)، اسکریپت Bootstrap تم و Providerها (React Query، App State، Locale، Theme، Loading) به‌همراه Toast را تنظیم می‌کند.
- تغییر زبان مسیر، Slug و Query معتبر را تا حد امکان حفظ می‌کند.

### قرارداد زبان Backend

پارامتر `lang` فقط به Endpointهایی ارسال می‌شود که در `docs/backend.yaml` مستند شده‌اند:

- محصولات (لیست/جزئیات و پیشنهادها)، دسته‌بندی‌ها، سبد خرید، علاقه‌مندی‌ها، بلاگ (لیست/جزئیات)، Sitemap نوشته‌ها و تمام Endpointهای نظرات (`/api/reviews/`, `/api/reviews/{id}/`, `/api/products/{slug}/reviews/`).
- `lib/store.ts`، `lib/blog-data.ts` و `lib/seo/sitemap.ts` در Fetchهای سرور `lang` را اضافه می‌کنند.
- `lib/cart.ts`، `lib/wishlist.ts` و `services/reviews.service.ts` آن را ارسال و Route Handlerها از طریق `lib/backend-lang.ts` به Backend منتقل می‌کنند.
- Auth، آدرس‌ها، استان/شهر، سفارش‌ها، درگاه‌ها، صوت، گالری، Site Schema و Sitemap محصولات/دسته‌بندی‌ها هرگز `lang` نمی‌گیرند.
- مقادیر و خطاهای Backend برای Endpointهای بدون زبان عیناً نمایش داده می‌شوند؛ متن‌های ثابت Frontend ترجمه شده‌اند.

## ۴. سیستم طراحی و تم

- `app/globals.css` سیستم طراحی فعلی «Dark Premium - Balanced Premium» را با پیش‌فرض روشن و Overrideهای تیره تعریف می‌کند. پالت برند: Navy `#111522`، Orange `#C44900` (Hover `#A63E00`، Active `#843200`، Light `#F08A4F`، Light Hover `#F7A06C`)، Platinum `#C7CAD2`، Obsidian `#0B0D14`، Navy Surface `#151927`، Elevated `#242938`، White `#FFFFFF`، Cool Gray `#F3F4F6`، Muted Gray `#777985`. همین مقادیر در `BRAND_PALETTE` در `lib/brand.ts` صادر شده‌اند.
- توکن‌های Semantic شامل `background`, `surface`, `surface-elevated`, `surface-hover`, `text`, `text-secondary`, `text-muted`, `text-inverse`, `border`, `border-strong`, `primary`, `accent`, `accent-hover`, `focus-ring`, `success/warning/error`، حالت‌های Rest/Hover/Active/Disabled اکشن‌ها، اکشن‌های ثانویه، حالت‌های Link، Focus دوگانه، Feedbackهای Success/Warning/Error/Info، Danger text/border، Scrim و سایه‌های Card/Elevated هستند. Aliasهای قدیمی (`paper`, `paper-elevated`, `ink`, `ink-secondary`, `line`, `line-subtle`) به توکن‌های جدید نگاشت شده‌اند.
- توکن‌های shadcn (`background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring` و توکن‌های Chart/Sidebar) به همین توکن‌ها متصل‌اند تا کامپوننت‌های Base UI در هر دو تم کار کنند.
- `lib/theme.tsx`: `ThemeProvider` با کلید `jolfa-theme` در `localStorage`، خواندن تم اعمال‌شده توسط Bootstrap در Mount و اعمال `data-theme` و کلاس `.dark`. در نبود Storage تم در همان نشست از طریق Attribute سند اعمال می‌شود. `lib/theme-script.ts` اسکریپت Pre-hydration برای جلوگیری از پرش تم است.
- `components/ThemeToggle.tsx`: در Header دسکتاپ و منوی موبایل در دسترس است.
- فونت‌ها در `app/globals.css` بر اساس `html[lang]` انتخاب می‌شوند: فارسی و عربی هر دو از پشته فونت فارسی لوکال (IRANSansXFaNum برای متن و Gofteh برای Display) استفاده می‌کنند؛ انگلیسی (DM Sans برای متن و Playfair Display برای Display) و روسی (Manrope برای هر دو). فونت‌های لوکال Instrument Serif، Anton، Inter و IranNastaliq هم در Layout بارگذاری می‌شوند. فونت‌های Google در زمان Build دانلود و توسط Next.js Self-host می‌شوند.
- هر دو انتخابگر `[data-theme="dark"]` و `.dark` پشتیبانی می‌شوند؛ Variant سفارشی `dark` در Tailwind هر دو را هدف می‌گیرد.
- استایل‌های Hero صفحه اصلی (`.home-hero*` و انیمیشن `homeRise`) به `prefers-reduced-motion` احترام می‌گذارند.

## ۵. ارتباط با Backend

### پراکسی BFF هم‌مبدأ

- `lib/backend-client.ts`: `backendFetch` و `buildProxyHeaders` با CSRF، Cookie، `X-CSRFToken`، `Referer` و انتقال همه `Set-Cookie`ها.
- `utils/forwardSetCookie.ts`: انتقال جداگانه هر Set-Cookie.
- `lib/api-client.ts`: پوشش Fetch سمت کلاینت با CSRF و نرمال‌سازی خطا و حفظ پیام‌های `detail` Backend.
- `lib/api-fallback.ts`: پیام‌های جایگزین متعلق به Frontend در Route Handlerها را بر اساس کوکی `jolfa-locale` محلی می‌کند؛ پیام‌های Backend را تغییر نمی‌دهد.
- `lib/backend-client.ts`: خطای Timeout/Abort را به 504 و خطای شبکه/عدم دسترسی به Backend را به 502 نگاشت می‌کند؛ وضعیت HTTP و بدنه JSON خود Backend حفظ می‌شود. `PATCH /api/auth/me` بدنه multipart را با `request.formData()` می‌خواند، یک `FormData` تازه با حفظ نام فیلدها و متادیتای فایل می‌سازد و بدون کپی کردن Boundary یا `Content-Length` ورودی ارسال می‌کند.
- Auth: `/api/auth/login`، `/verify-otp`، `/logout`، `/me`، `/csrf`، `/bootstrap` (Stub قدیمی و بلااستفاده)، `/addresses/get`، `/addresses/post`، `/addresses/[id]`، `/provinces`، `/provinces/[id]/cities`.
- Cart: `/api/cart`، `/api/cart/items`، `/api/cart/items/[sku]` (همه `lang` مستند را ارسال می‌کنند).
- Wishlist: `/api/wishlist`، `/api/wishlist/items`، `/api/wishlist/items/[slug]` (همه `lang` مستند را ارسال می‌کنند).
- Checkout/Orders: `/api/checkout/gateways`، `/api/orders`، `/api/orders/[token]`، `/address`، `/cancel`، `/items`، `/items/[item_id]`، `/pay`.
- Reviews: `/api/reviews` (GET با فیلترهای مستند `page`, `product`, `post`, `user` و POST)، `/api/reviews/[id]` (GET/PUT/PATCH/DELETE) و `/api/products/[slug]/reviews` (GET با `page`, `page_size`). همه از طریق `withBackendLang` مقدار `lang` را منتقل می‌کنند.
- Search: `/api/search?q=&lang=` درخواست جستجوی عمومی مرورگر را به جستجوی مستند محصولات Backend منتقل می‌کند تا `SearchDialog` مستقیماً به Backend درخواست نزند.
- Audio: `/api/audio?src=` فقط از Origin تنظیم‌شده در `NEXT_PUBLIC_BACKEND_BASE_URL` با پشتیبانی Range صوت را Proxy می‌کند.
- Revalidate: `/api/revalidate` (بخش SEO).

### دریافت داده عمومی در سرور

`lib/store.ts` و `lib/blog-data.ts` داده‌های عمومی را مستقیم در سرور با Tagهای کش Next.js و `revalidate: 300` دریافت می‌کنند:

- لیست محصولات: `lang`, `category`, `featured`, `in_stock`, `ordering`, `page`, `page_size`, `search`؛ هیچ پارامتر Collection ارسال نمی‌شود.
- جزئیات محصول: `lang` و Slug. صفحه محصول برای رندر از `fresh: true` (`cache: "no-store"`) استفاده می‌کند در حالی که متادیتا از Fetch کش‌شده با Tag و ۳۰۰ ثانیه می‌خواند. فیلدهای Collection در پاسخ Backend فقط به‌عنوان داده نادیده‌گرفته‌شده تحمل می‌شوند.
- محصولات پیشنهادی (`getRecommendedProducts`): ابتدا از همان دسته‌بندی مستند (بدون محصول جاری)، و در صورت خالی بودن از جدیدترین محصولات؛ همیشه با `lang`.
- لیست/جزئیات دسته‌بندی: `lang`, ordering/page/page_size/search؛ جزئیات دسته از `image`، `image_dark`، `meta_tag`، سلسله‌مراتب و لیست محصولات Backend استفاده می‌کند؛ محصولات صفحه‌بندی‌شده دسته از `/products/?category=slug` خوانده می‌شوند.
- لیست/جزئیات بلاگ: `lang`, ordering, featured, period, page, page_size, search؛ زبان نوشته در متادیتا و Indexability رعایت می‌شود. پارامتر مسیر Next.js برای Slugهای غیرASCII به‌صورت Percent-encoded می‌رسد، بنابراین `getPostBySlug` Slug را یک بار Decode و سپس برای Backend Encode می‌کند. فقط پاسخ 404 واقعی Backend به `notFound()` منتهی می‌شود؛ خطاهای دیگر به Error Boundary می‌رسند. صفحه جزئیات بلاگ `revalidate = 3000` دارد، در حالی که کش Tag لایه داده ۳۰۰ ثانیه به‌همراه Revalidate بر اساس درخواست است.
- داده‌های صفحه اصلی: حداکثر ۸ محصول ویژه، ۴ محصول جدید، ۶ دسته‌بندی و ۳ نوشته آخر؛ هر Fetch در صورت خطا به `null` تبدیل می‌شود.
- در صورت عدم دسترسی به Backend، صفحات اصلی و لیست‌ها حالت خطای محلی نشان می‌دهند و Build استاتیک نمی‌شکند؛ صفحات جزئیات خطای 404/Error محلی دارند.

## ۶. مدیریت وضعیت

- TanStack Query با همان تنظیمات `retry: 1`, `staleTime: 30_000`, `refetchOnWindowFocus: false`.
- Query Keyها در `lib/queryKeys.ts` متمرکزند: کلیدهای پایه (`cart`, `wishlist`, `orders`, `checkAuth`, `addresses`, `reviews`, `productReviews`, `postReviews`, ...) و کلیدهای وابسته به زبان (`cartFor(locale)`, `wishlistFor(locale)`, `products.search(locale, query)`, `reviewsFor(locale)`, `productReviewsFor(locale, slug)`, `postReviewsFor(locale, slug)`). رفتار Invalidation/Removal با پیشوند حفظ شده است.
- `hooks/useReviews.ts` مسئول Queryها و Mutationهای نظرات است: صفحه‌بندی نامتناهی نظرات کاربر، نظرات محصول، نظرات نوشته‌ها، نظر شخصی کاربر روی هر هدف، و Mutationهای ایجاد/ویرایش جزئی/حذف که همه فهرست‌های نظرات (داشبورد، محصول، نوشته) را Invalidate می‌کنند چون ویرایش ممکن است نظر را به وضعیت `pending` برگرداند.
- `hooks/useQuickAdd.ts` بین کارت‌های کاتالوگ (`components/ProductCard/QuickAddToCart.tsx`) و کارت‌های محصول صفحه اصلی (`components/home/HomeProductCard.tsx`) مشترک است.
- `lib/app-state.tsx` همچنان فقط Toast را مدیریت می‌کند. Locale و Theme Providerهای مستقل و سبک دارند و Global Store جدیدی اضافه نشده است.

## ۷. منطق تجاری حفظ‌شده

این بخش‌ها از نظر رفتاری تغییر نکرده‌اند و فقط UI، تم، ترجمه و نگاشت فیلدهای نمایشی اصلاح شده است:

- ورود موبایل + OTP، کوکی نشست، پروفایل، خروج و CRUD آدرس (OTP همچنان پنج‌رقمی و Resend از طریق همان درخواست Login است).
- سبد مهمان با `cart_token`، افزودن/تغییر تعداد/حذف و مجموع محاسبه‌شده توسط Backend. UI قیمت واحد و مجموع Backend را نشان می‌دهد و قیمت فروش جدید محاسبه نمی‌کند.
- افزودن سریع به سبد از کارت محصول: اگر فقط یک Variant قابل خرید (موجود و دارای قیمت) باشد مستقیم با تعداد ۱ اضافه می‌شود؛ اگر چند Variant باشد دیالوگ انتخاب سایز باز می‌شود؛ Variantهای ناموجود یا بدون قیمت غیرفعال‌اند و پاسخ‌های 400/404/409 پیام Backend را Toast و داده سرور را Refresh می‌کنند.
- Wishlist همچنان عضومحور است (`enabled: !!me`) و با OpenAPI هم‌خوان است.
- انتخاب/ثبت آدرس، ایجاد سفارش از سبد، لیست/جزئیات سفارش، تغییر آدرس، مدیریت آیتم‌ها، لغو، درگاه‌ها، شروع پرداخت، Redirect کامل، Callback بدون پیشوند و Refetch رسمی وضعیت سفارش.
- `useMembership` همچنان Fail-closed است.
- UI سفارش با فیلدهای مستند Backend هم‌راستا شد: `OrderItem` (`id`, `title`, `sku`, `options`, `quantity`, `unit_price`, `total_price`, `image`) و `OrderList` (`items_count`). مبلغ هر ردیف از `total_price` و خلاصه‌ها از مبالغ Backend می‌آیند.
- مسیرهای تکراری قدیمی نتیجه پرداخت حذف شدند؛ `/orders/[token]/result` تنها صفحه رسمی نتیجه است.

## ۸. نظرات و کامنت‌ها

- نظرات برای محصولات و نوشته‌های بلاگ فعال است (`types/reviews.d.ts`)؛ هر `Review` در Backend دقیقاً به یکی از `product` یا `post` تعلق دارد و Payload نوشتن باید دقیقاً یکی از این دو را ارسال کند.
- ثبت نظر نیازمند عضویت است: مهمان پیام ورود با مسیر بازگشت `next` می‌بیند. برای هر کاربر روی هر هدف فقط یک نظر مجاز است که هم سمت کلاینت (بررسی زودهنگام تکراری) و هم Backend آن را اعمال می‌کند؛ اگر نظر قبلی وجود داشته باشد فرم ویرایش نمایش داده می‌شود نه فرم جدید.
- اعتبارسنجی (`lib/reviews.ts`): امتیاز ۱ تا ۵، متن اجباری و غیرخالی پس از Trim و حداکثر ۵۶۰ کاراکتر. ایجاد با `POST /api/reviews`، ویرایش با `PATCH /api/reviews/{id}` (فقط امتیاز/متن) و حذف با `DELETE /api/reviews/{id}`. ارسال درخواست فقط پس از تأیید صریح در دیالوگ تأیید انجام می‌شود.
- مدیریت (Moderation): نظر جدید یا ویرایش‌شده به وضعیت `pending` برمی‌گردد. فقط نظرات `approved` در Carousel عمومی محصول/نوشته نمایش داده می‌شوند؛ `/reviews` فهرست نظرات خود کاربر را با وضعیت (`pending`, `approved`, `rejected`) و دکمه‌های ویرایش/حذف نشان می‌دهد. شماره تلفن برای نمایش با `maskReviewerPhone` ماسک می‌شود.
- کامنت نوشته‌های بلاگ تابع فیلد `allow_comments` در Backend است و در حالت غیرفعال پیام محلی نمایش می‌دهد.
- Carousel عمومی با Swiper Coverflow پیاده شده (`components/Reviews/ReviewCarousel.tsx`)؛ `/reviews` مخصوص اعضا، دارای `noindex` است و در Sitemap یا فهرست Disallow ربات‌ها نیست (ربات‌ها مسیرهای خصوصی دیگر را می‌بندند).
- داده ساخت‌یافته عمداً تا مشخص شدن سیاست Moderation/SEO نظرات، Markup مربوط به Review/Rating تولید نمی‌کند.

## ۹. مرز نمایش قیمت

- `lib/price.ts` تنها مرجع قالب‌بندی مبلغ و انتخاب ارز بر اساس زبان است.
- فارسی (`fa`) فیلدهای تومانی Backend (`price`, `compare_price`, `total_price`) را با همان قالب عددی `fa-IR` نمایش می‌دهد.
- زبان‌های غیرفارسی (`en`, `ar`, `ru`) فیلدهای USD ارائه‌شده توسط Backend (`price_usd`, `compare_price_usd`) را با `Intl.NumberFormat(locale, { style: "currency", currency: "USD" })` نمایش می‌دهند. هیچ تبدیل تومان به دلار یا نرخ ارز سمت Frontend انجام نمی‌شود.
- توابع `getVariantPrice`، `getVariantComparePrice`، `formatVariantPrice` و `variantHasDisplayPrice` در کارت محصول، افزودن سریع، صفحه محصول، پیشنهادها، نوار موبایل، کارت‌های خانه و نتایج جستجو استفاده می‌شوند.
- قیمت اقلام سبد برای زبان‌های غیرفارسی از `price_usd` می‌آید و مجموع USD از جمع مبالغ USD اقلام محاسبه می‌شود. نبود قیمت USD باعث نمایش «قیمت در دسترس نیست» و غیرفعال شدن افزودن آن Variant می‌شود و هرگز به قیمت تومان برنمی‌گردد.
- Endpointهای سفارش فعلاً فقط مبالغ تومانی دارند؛ در زبان‌های غیرفارسی مبالغ سفارش با `formatOrderAmount` به‌صورت «در دسترس نیست» نمایش داده می‌شوند.
- صفحه محصول `compare_price`/`compare_price_usd` را فقط زمانی خط‌خورده نشان می‌دهد که قیمت دارد و از قیمت انتخاب‌شده بیشتر است؛ تخفیفی ساخته نمی‌شود.
- کارت‌های محصول صفحه اصلی می‌توانند «قیمت هر کیلوگرم» را فقط برای نمایش از قیمت Variant به ارز زبان فعال و برچسب وزن محاسبه کنند (`lib/home-product.ts`)؛ این مقدار هیچ تأثیری بر سبد، سفارش یا قیمت‌گذاری Backend ندارد.
- Product JSON-LD تا تأیید قرارداد داده ساخت‌یافته هیچ `offers`، `price` یا `priceCurrency` تولید نمی‌کند.

## ۱۰. صفحات

- **خانه**: `HomeHeader` (لوگوی Resolveشده، منوی دسته‌بندی از شش دسته اول، دیالوگ جستجو، تعویض زبان/تم، تعداد سبد، منوی حساب)، `HomeHero` متحرک با تصویر کارخانه و دانه‌های قهوه و پشتیبانی از کاهش حرکت، نوار اعتماد (آیکون‌های اختیاری با Fallback)، دسته‌بندی‌ها، محصولات پرفروش ویژه (با یادداشت حداقل سفارش)، بنر تبلیغاتی، جدیدترین محصولات، بخش «چرا جلفا کافی»، آخرین نوشته‌های مجله، آکاردئون FAQ (`#faq`) و بلوک خبرنامه. فرم خبرنامه فقط سمت کلاینت ایمیل را اعتبارسنجی می‌کند و Endpoint Backend ندارد؛ پیام محلی عدم دسترسی را همراه لینک Instagram رسمی نشان می‌دهد. صفحه اصلی JSON-LDهای `WebPage` و `FAQPage` و حالت‌های خالی/خطای محلی دارد؛ هیچ نظر، گالری یا ارسال خبرنامه ساختگی ندارد.
- **محصولات**: جستجو، دسته‌بندی، Featured، موجودی، مرتب‌سازی مستند و Pagination با حالت‌های خالی/خطا.
- **جزئیات محصول**: لینک/Breadcrumb دسته‌بندی، محتوای محلی Backend، گالری، Variantها، موجودی، قیمت بر اساس ارز زبان فعال، قیمت Compare، صوت، Wishlist، سبد، جدول ویژگی‌ها در صورت وجود Attribute، بخش نظرات محصول، پیشنهادهای غیرکالکشنی (دسته‌بندی مشابه یا جدیدترین‌ها)، بازدیدهای اخیر و JSON-LD ایمن.
- **دسته‌بندی‌ها**: لیست/جزئیات محلی، سلسله‌مراتب، انتخاب `image_dark` بر اساس تم، محصولات از طریق فیلتر Catalog.
- **درباره ما**: صفحه بازطراحی‌شده و محلی‌شده (Hero، بخش‌های داستان/مأموریت، ارزش‌ها، ویژگی‌ها و CTA) با متن تأییدشده در هر چهار دیکشنری و تصاویر کارخانه. متادیتا فقط فارسی (`fa`) را Indexable می‌داند و تا تأیید رسمی ترجمه‌ها، `alternatesLocales` را `fa` قرار می‌دهد. ثابت‌های برند (از جمله آمار) در `lib/brand.ts` هستند؛ آدرس یا نقشه‌ای ساخته نشده است.
- **لیست بلاگ**: چیدمان مجله‌ای با Hero ویژه و کارت‌های ویژه (`featured=true`)، جدیدترین نوشته‌ها، منتخب هفته (`period=week`) و پربازدیدترین‌ها (`ordering=-view_count`) همراه حالت‌های خالی/خطا و JSON-LD فهرست.
- **جزئیات بلاگ**: محتوای محلی، پاک‌سازی HTML (`lib/sanitize-html.ts`) قبل از `dangerouslySetInnerHTML`، تشخیص برچسب دسته (`lib/blog.ts`)، محصولات مرتبط، نظرات/کامنت‌ها با رعایت `allow_comments`، گالری تصویر و ویدیو، متادیتای محلی و JSON-LD از نوع `BlogPosting`.
- **تماس**: صفحه اطلاع‌رسانی حداقلی فقط با Instagram رسمی؛ بدون فرم جعلی، شماره، آدرس یا نماد اعتماد.
- **قوانین**: اطلاع‌رسانی محافظه‌کارانه درباره در دسترس نبودن متن حقوقی تأییدشده.
- **راهنمای خرید**: مراحل واقعی روند فعلی سفارش و اطلاع‌رسانی محدودیت فروش داخلی.
- **نظرات**: داشبورد کاربر احراز هویت‌شده برای نظرات محصول/نوشته با ایجاد، ویرایش، حذف و وضعیت مدیریت.
- **Header/Footer**: صفحات معمولی از `Navbar`/`Footer` و صفحه اصلی از `HomeHeader`/`HomeFooter` استفاده می‌کنند. هر دو جستجو، تم، زبان، سبد، حساب کاربری و Instagram رسمی را دارند و Footer صفحه اصلی از پالت Navy برند استفاده می‌کند. هیچ برند قدیمی یا نماد اعتماد غیرمرتبطی وجود ندارد.

## ۱۱. SEO و کش

- `lib/seo/site.ts`: دامنه `https://jolfa-coffee.com` با اولویت Envها (`NEXT_PUBLIC_SITE_URL` -> `NEXT_PUBLIC_REFERER` -> `NEXT_PUBLIC_FRONTEND_BASE_URL` -> Fallback تولید)، با نادیده گرفتن Hostهای محلی و Origin قدیمی Adagio و ارتقای http به https؛ سازنده URL محلی، Hreflang و Normalize مسیرهای قدیمی.
- `lib/seo/metadata.ts`: Canonical خودارجاع هر زبان، `hreflang` برای زبان‌های موجود، `x-default`، OG Locale، OG/Twitter و متادیتای مقاله. `meta_tag.canonical_url` Backend به مسیر زبان فعال نرمال می‌شود.
- `lib/seo/schema.ts`: Organization، WebSite، WebPage، FAQPage (صفحه اصلی)، BreadcrumbList، ItemList، Blog/BlogPosting، AboutPage و ProductGroup/Product بدون Offer/Rating/Review ساختگی. هیچ اطلاعات برند قدیمی در Schema نیست و Markup نظر/امتیاز تولید نمی‌شود.
- `lib/seo/sitemap.ts` + `app/sitemap.ts`: URLهای محلی صفحات عمومی، محصولات فعال، دسته‌بندی‌ها و نوشته‌های منتشرشده؛ بدون Collections و `/reviews`؛ Fetch نوشته‌ها با `lang` مستند و حذف تکراری‌ها؛ Fallback 300 ثانیه. About فقط فارسی است چون نسخه غیرفارسی Index نمی‌شود.
- `app/robots.ts`: مسدودسازی `/api/` و مسیرهای login/profile/cart/wishlist/orders در همه زبان‌ها و معرفی Sitemap. `/reviews` از طریق متادیتای `noindex` صفحه کنترل می‌شود.
- `app/og/route.tsx`: تصویر OG 1200x630 با برند جلفا.
- `app/api/revalidate/route.ts`: حفظ کامل قرارداد Secret، 401/503/400، Payload (`product|collection|category|post|all` و `slug`/`action` اختیاری) و Tagها؛ Revalidate مسیرهای محلی و Aliasهای قدیمی. `collection` فقط برای سازگاری Webhook پذیرفته می‌شود.
- `SEO_REVALIDATE_SECRET` فقط سمت سرور است. هدر `X-Robots-Tag` در محیط غیر production حفظ شده است.
- کش صفحه‌ها: بیشتر صفحات عمومی `revalidate = 300` دارند؛ جزئیات بلاگ `revalidate = 3000` دارد؛ صفحه محصول با `fresh: true` رندر می‌شود در حالی که متادیتا از کش Tagدار می‌خواند؛ `/api/revalidate` مسیر رسمی Invalidation است.

## ۱۲. رسانه و پیکربندی

- `next.config.ts` الگوهای تصویر را از `NEXT_PUBLIC_BACKEND_BASE_URL` می‌سازد؛ یک الگوی میزبان رسانه اضافه (`http://api.moonshiner.ir/media/**`) برای رسانه‌های موجود Backend مجاز مانده است. `output: "standalone"` فعال است.
- Audio Proxy فقط Origin تنظیم‌شده Backend را می‌پذیرد.
- Redirectهای قدیمی از `next.config.ts` به `middleware.ts` منتقل شدند تا با Locale Routing تداخل نداشته باشند.
- `docker-compose.yml` پورت میزبان را با `${FRONTEND_PORT:-3000}:3000` نگاشت می‌کند تا بدون Build مجدد قابل تنظیم باشد؛ `SEO_REVALIDATE_SECRET` در زمان اجرا پاس داده می‌شود.
- وابستگی‌های خارجی (قوانین، تماس/نقشه، ترجمه‌ها و حفره‌های زبان Backend) طبق برنامه پیاده‌سازی باز هستند.

## ۱۳. وابستگی‌های باز

1. فیلدهای USD در Backend فقط برای Variantهای محصول و اقلام سبد مستند شده‌اند؛ مبالغ سفارش و محدودیت درگاه‌ها معادل USD ندارند و در زبان‌های غیرفارسی «در دسترس نیست» نمایش داده می‌شوند. متن نهایی کسب‌وکار برای قیمت ناموجود هم باید تأیید شود.
2. تأیید رسمی ترجمه‌های About (متن هر چهار زبان موجود است اما فعلاً فقط فارسی Indexable است) و متن تأییدشده محدودیت خرید بین‌المللی.
3. اطلاعات تماس، آدرس/نقشه (در صورت نیاز)، متون حقوقی و راهنمای ارسال رسمی جلفا.
4. محتوای `meta_tag`، `json_ld`، `breadcrumb_ld` و `/api/seo/site-schema/` در Backend باید برای جلفا و ارز تأیید شود؛ تا آن زمان ارز در داده ساخت‌یافته قابل انتشار نیست.
5. حفره‌های زبان در Endpointهای بدون `lang` و سیاست نمایش خطاهای Backend.
6. سیاست Slug/زبان نوشته‌های بلاگ؛ رفتار فعلی بر اساس `lang` و فیلد `language` پاسخ است.
7. سیاست Moderation/SEO نظرات: اینکه نظرات تأییدشده در آینده در داده ساخت‌یافته نمایش داده شوند یا نه، و اینکه `/reviews` هم به Disallow ربات‌ها اضافه شود یا نه.
