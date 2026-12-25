# جلفا کافی — معماری پروژه

> نسخه انگلیسی: [ARCHITECTURE.md](./ARCHITECTURE.md)

## ۱. نمای کلی

این مخزن، فرانت‌اند و لایه BFF فروشگاه جلفا کافی با Next.js 15 App Router است. Backend جداگانه (DRF-style) مالک محصولات، قیمت‌ها، موجودی، سبد خرید، علاقه‌مندی‌ها، حساب‌ها، آدرس‌ها، سفارش‌ها، پرداخت‌ها و محتوای بلاگ است.

در جریان بازطراحی برند، الگوهای BFF، نشست، سبد خرید، سفارش و پرداخت حفظ شدند و هویت برند، مسیرها، چندزبانه‌سازی، تم و لایه نمایش جایگزین شدند.

## ۲. پشته فناوری

- Next.js `15.5.20` (App Router)، React 19، TypeScript با `strict`
- Tailwind CSS v4، CSS Variables، shadcn/ui روی Base UI
- TanStack React Query v5 با Query Keyهای متمرکز
- react-hook-form + Zod
- lucide-react و `wavesurfer.js`
- Vitest/jsdom برای تست‌های موجود (در این مرحله تست جدیدی نوشته و تست‌ها اجرا نشدند)

هیچ وابستگی جدیدی برای i18n یا Theme اضافه نشد.

## ۳. مسیرها و بین‌المللی‌سازی

### مسیرهای عمومی

تمام صفحات مشتری‌محور زیر `app/[locale]/**` قرار دارند و برای هر چهار زبان یک بار پیاده‌سازی شده‌اند:

- `/` (فارسی پیش‌فرض بدون پیشوند)، `/en`، `/ar`، `/ru`
- `/products`، `/products/[slug]`
- `/categories`، `/categories/[slug]`
- `/blog`، `/blog/[slug]`
- `/about`، `/contact-me`، `/order-guide`، `/terms`
- `/cart`، `/wishlist`، `/profile`، `/login`، `/login/[phonenumber]`
- `/orders`، `/orders/[token]`، `/orders/result`، `/orders/[token]/result`

### middleware.ts

- زبان‌ها: `fa` (پیش‌فرض، بدون پیشوند، RTL)، `en` (LTR)، `ar` (RTL)، `ru` (LTR).
- `/fa/...` با 308 به مسیر بدون پیشوند redirect می‌شود.
- مسیرهای بدون پیشوند به‌صورت داخلی به `/fa/...` rewrite می‌شوند؛ URL مرورگر تمیز می‌ماند.
- `/en`، `/ar`، `/ru` عبور می‌کنند و کوکی غیرحساس `jolfa-locale` را ست می‌کنند.
- مسیرهای قدیمی `/store`, `/store/products/...`, `/store/categories/...`, `/store/cart`, `/store/wishlist`, `/store/orders/...`, `/store/order-guide`, `/product/:slug` به مسیرهای Canonical هدایت می‌شوند.
- پیشوندهای ناشناخته مانند `/de/products` به مسیر Catch-all زیر `[locale]` می‌روند و 404 محلی نمایش می‌دهند؛ هرگز صفحه معتبر فارسی برنمی‌گردانند.
- Callback پرداخت طبق قرارداد Backend بدون پیشوند زبان است. برای `/orders/{token}/result` و `/orders/result`، در صورت وجود کوکی `jolfa-locale` غیرفارسی، middleware کاربر را به همان زبان هدایت می‌کند؛ در غیر این صورت فارسی پیش‌فرض است. منطق تأیید پرداخت تغییر نکرده است.
- `/api/*`، `/_next/*`، `/og`، `/sitemap.xml`، `/robots.txt` و فایل‌های استاتیک از Locale Rewrite مستثنا هستند.

### دیکشنری‌ها و تنظیمات زبان

- `lib/i18n/config.ts`: تنظیمات هر زبان (`direction`, `urlPrefix`, `htmlLang`, `backendLang`, `ogLocale`, `nativeLabel`).
- `lib/i18n/messages/{fa,en,ar,ru}.ts`: دیکشنری‌های Typed با کلیدهای یکسان؛ TypeScript کامل بودن زبان‌های `en/ar/ru` را نسبت به کلیدهای `fa` بررسی می‌کند.
- `lib/i18n/routing.ts`: توابع `stripLocalePrefix`, `localizedPath`, `switchLocalePath`.
- `lib/i18n/client.tsx`: `LocaleProvider` و `useI18n()` شامل `t`, `href`, `formatNumber`, `formatDate`.
- `lib/i18n/server.ts`: ترجمه در Server Componentها.
- `app/[locale]/layout.tsx` ریشه سند است و `lang`/`dir`، فونت‌ها، اسکریپت Bootstrap تم و Providerها را تنظیم می‌کند.
- تغییر زبان مسیر، Slug و Query معتبر را تا حد امکان حفظ می‌کند.

### قرارداد زبان Backend

پارامتر `lang` فقط به Endpointهایی ارسال می‌شود که در `docs/backend.yaml` مستند شده‌اند:

- محصولات (لیست/جزئیات)، دسته‌بندی‌ها، سبد خرید، علاقه‌مندی‌ها، بلاگ (لیست/جزئیات)، Sitemap نوشته‌ها و نظرات محصول.
- `lib/store.ts`، `lib/blog-data.ts` و `lib/seo/sitemap.ts` در Fetchهای سرور `lang` را اضافه می‌کنند.
- `lib/cart.ts` و `lib/wishlist.ts` آن را ارسال و Route Handlerها از طریق `lib/backend-lang.ts` به Backend منتقل می‌کنند.
- Auth، آدرس‌ها، استان/شهر، سفارش‌ها، درگاه‌ها، صوت، گالری، Site Schema و Sitemap محصولات/دسته‌بندی‌ها هرگز `lang` نمی‌گیرند.
- مقادیر و خطاهای Backend برای Endpointهای بدون زبان عیناً نمایش داده می‌شوند؛ متن‌های ثابت Frontend ترجمه شده‌اند.

## ۴. سیستم طراحی و تم

- پالت رسمی در `app/globals.css`: Navy `#08063A`، Orange `#C44900`، Burgundy `#43031F`، White `#FFFFFF`، Black `#000000`، Green `#183A37`، Cream `#EFD6AC`، Turquoise `#ABE6DF`.
- توکن‌های Semantic روشن/تیره طبق `specs/001-jolfa-coffee-storefront/contracts/design-system.md` پیاده شده‌اند: `paper`, `paper-elevated`, `ink`, `ink-secondary`, `line`, `line-subtle`، حالت‌های Hover/Active/Disabled اکشن‌ها، لینک‌ها، Focus دوگانه، Feedbackهای Success/Warning/Error/Info، Scrim و Danger text/border.
- توکن‌های shadcn (`background`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`) به همین توکن‌ها متصل‌اند.
- `lib/theme.tsx`: `ThemeProvider` با ذخیره‌سازی در `localStorage` کلید `jolfa-theme`، پیش‌فرض بر اساس ترجیح سیستم، Fallback روشن و رفتار امن در نبود Storage.
- `lib/theme-script.ts`: اسکریپت Pre-hydration برای جلوگیری از پرش تم.
- `components/ThemeToggle.tsx`: در Header دسکتاپ و منوی موبایل در دسترس است.
- فونت‌ها: IRANSansXFaNum/Gofteh برای فارسی، Inter + Instrument Serif برای انگلیسی، Inter با Fallback سیستم برای روسی و Fallback سیستم برای پوشش حروف عربی.
- هر دو انتخابگر `[data-theme="dark"]` و `.dark` پشتیبانی می‌شوند.

## ۵. ارتباط با Backend

### پراکسی BFF هم‌مبدأ

- `lib/backend-client.ts`: `backendFetch` و `buildProxyHeaders` با CSRF، Cookie، `X-CSRFToken`، `Referer` و انتقال همه `Set-Cookie`ها.
- `utils/forwardSetCookie.ts`: انتقال جداگانه هر Set-Cookie.
- `lib/api-client.ts`: پوشش Fetch سمت کلاینت با CSRF و نرمال‌سازی خطا.
- `lib/api-fallback.ts`: پیام‌های جایگزین متعلق به Frontend در Route Handlerها را بر اساس کوکی `jolfa-locale` محلی می‌کند؛ پیام‌های Backend را تغییر نمی‌دهد.
- Auth، Addresses، Provinces/Cities، Cart، Wishlist، Checkout، Orders، Audio و Revalidate همه در `app/api/**` حفظ شده‌اند.
- `app/api/search`: پل جستجوی عمومی که درخواست مرورگر را به جستجوی مستند محصولات Backend منتقل می‌کند تا `SearchDialog` مستقیماً به Backend درخواست نزند.
- `app/api/audio`: فقط از Origin تنظیم‌شده در `NEXT_PUBLIC_BACKEND_BASE_URL` با پشتیبانی Range صوت را Proxy می‌کند.
- Cart و Wishlist در Route Handlerها پارامتر `lang` را به Backend منتقل می‌کنند.

### دریافت داده عمومی در سرور

- `lib/store.ts`: محصولات با پارامترهای مستند `lang`, `category`, `featured`, `in_stock`, `ordering`, `page`, `page_size`, `search`؛ بدون هیچ وابستگی به Collections.
- `lib/blog-data.ts`: بلاگ با `lang`, ordering, featured, period, page_size.
- `lib/gallery.ts`: گالری مشتریان با کش ساعتی و خطای امن.
- کش صفحات عمومی با `revalidate: 300` و Tagهای موجود.
- در صورت عدم دسترسی به Backend، صفحات اصلی و لیست‌ها حالت خطای محلی نشان می‌دهند و Build استاتیک نمی‌شکند؛ صفحات جزئیات خطای 404/Error محلی دارند.

## ۶. مدیریت وضعیت

- TanStack Query با همان تنظیمات `retry: 1`, `staleTime: 30_000`, `refetchOnWindowFocus: false`.
- Query Keyها در `lib/queryKeys.ts` متمرکزند: کلیدهای پایه برای Invalidation (`cart`, `wishlist`, ...) و کلیدهای وابسته به زبان (`cartFor(locale)`, `wishlistFor(locale)`, `products.search(locale, query)`).
- `lib/app-state.tsx` همچنان فقط Toast را مدیریت می‌کند. Locale و Theme Providerهای مستقل و سبک دارند و Global Store جدیدی اضافه نشده است.

## ۷. منطق تجاری حفظ‌شده

این بخش‌ها از نظر رفتاری تغییر نکرده‌اند و فقط UI، تم، ترجمه و نگاشت فیلدهای نمایشی اصلاح شده است:

- ورود موبایل + OTP، کوکی نشست، پروفایل، خروج و CRUD آدرس (OTP همچنان پنج‌رقمی و Resend از طریق همان درخواست Login است).
- سبد مهمان با `cart_token`، افزودن/تغییر تعداد/حذف و مجموع محاسبه‌شده توسط Backend. UI قیمت واحد و مجموع Backend را نشان می‌دهد و قیمت فروش جدید محاسبه نمی‌کند.
- Wishlist همچنان عضومحور است (`enabled: !!me`) و با OpenAPI هم‌خوان است.
- انتخاب/ثبت آدرس، ایجاد سفارش از سبد، لیست/جزئیات سفارش، تغییر آدرس، مدیریت آیتم‌ها، لغو، درگاه‌ها، شروع پرداخت، Redirect کامل، Callback بدون پیشوند و Refetch رسمی وضعیت سفارش.
- `useMembership` همچنان Fail-closed است.
- UI سفارش با فیلدهای مستند Backend هم‌راستا شد: `OrderItem` (`id`, `title`, `sku`, `options`, `quantity`, `unit_price`, `total_price`, `image`) و `OrderList` (`items_count`). مبلغ هر ردیف از `total_price` و خلاصه‌ها از مبالغ Backend می‌آیند.
- مسیرهای تکراری قدیمی نتیجه پرداخت حذف شدند؛ `/orders/[token]/result` تنها صفحه رسمی نتیجه است.

## ۸. مرز نمایش قیمت

- `lib/price.ts` تنها مرجع قالب‌بندی مبلغ است.
- `formatBackendAmount` مقدار عددی دقیق را بدون نماد یا واحد ارز و بدون تبدیل تومان/ریال یا نرخ ارز، با قالب زبان فعال نمایش می‌دهد.
- `price: null` پیام محلی «قیمت در دسترس نیست» را نشان می‌دهد و افزودن آن Variant را غیرفعال می‌کند.
- Product JSON-LD هیچ `offers`، `price` یا `priceCurrency` تولید نمی‌کند چون قرارداد Backend ارز را مشخص نکرده است.

## ۹. صفحات

- **خانه**: Hero با تصویر رسمی دانه‌های قهوه، آمار تأییدشده، محصولات ویژه/جدید، دسته‌بندی‌ها، داستان برند، بلاگ، گالری مشتریان و CTA؛ بدون نظر ساختگی یا Newsletter.
- **محصولات**: جستجو، دسته‌بندی، Featured، موجودی، مرتب‌سازی مستند و Pagination با حالت‌های خالی/خطا.
- **جزئیات محصول**: محتوای محلی Backend، گالری، Variantها، موجودی، قیمت خنثی، صوت، Wishlist، سبد، پیشنهادهای غیرکالکشنی (دسته‌بندی مشابه یا جدیدترین‌ها)، بازدیدهای اخیر و JSON-LD ایمن.
- **دسته‌بندی‌ها**: لیست/جزئیات محلی، سلسله‌مراتب، انتخاب `image_dark` بر اساس تم، محصولات از طریق فیلتر Catalog.
- **درباره ما**: متن دقیق تأییدشده فارسی (همیشه با RTL)، آمار `120+`، `97%` و `5+`، لینک رسمی Instagram و تصاویر موجود برند. نسخه‌های غیرفارسی `noindex` هستند و متن اصلی فارسی را با اطلاع‌رسانی رسمی‌نبودن ترجمه نشان می‌دهند. هیچ آدرس یا نقشه‌ای ساخته نشده است.
- **بلاگ**: لیست/جزئیات محلی، پاک‌سازی HTML (`lib/sanitize-html.ts`) قبل از `dangerouslySetInnerHTML`، Media و محصولات مرتبط.
- **تماس**: صفحه اطلاع‌رسانی حداقلی فقط با Instagram رسمی؛ بدون فرم جعلی.
- **قوانین**: اطلاع‌رسانی محافظه‌کارانه درباره در دسترس نبودن متن حقوقی تأییدشده.
- **راهنمای خرید**: مراحل واقعی روند فعلی سفارش و اطلاع‌رسانی محدودیت فروش داخلی.
- **Header/Footer**: لوگوی جلفا، ناوبری واکنش‌گرا، جستجو، تم، زبان، سبد، حساب کاربری و Instagram رسمی؛ بدون برند قدیمی یا نمادهای اعتماد غیرمرتبط.

## ۱۰. SEO و کش

- `lib/seo/site.ts`: دامنه `https://jolfa-coffee.com` با اولویت Envهای موجود؛ سازنده URL محلی، Hreflang و Normalize مسیرهای قدیمی.
- `lib/seo/metadata.ts`: Canonical خودارجاع هر زبان، `hreflang` برای زبان‌های موجود، `x-default`، OG Locale، OG/Twitter و متادیتای مقاله. `meta_tag.canonical_url` Backend به مسیر زبان فعال نرمال می‌شود.
- `lib/seo/schema.ts`: Organization، WebSite، WebPage، BreadcrumbList، ItemList، Blog/BlogPosting، AboutPage و ProductGroup/Product بدون Offer/Rating/Review ساختگی. هیچ اطلاعات برند قدیمی در Schema نیست.
- `lib/seo/sitemap.ts` + `app/sitemap.ts`: URLهای محلی صفحات عمومی، محصولات فعال، دسته‌بندی‌ها و نوشته‌های منتشرشده؛ بدون Collections؛ Fetch نوشته‌ها با `lang` مستند و حذف تکراری‌ها؛ Fallback 300 ثانیه. About فقط فارسی است چون نسخه غیرفارسی Index نمی‌شود.
- `app/robots.ts`: مسدودسازی `/api/` و مسیرهای خصوصی در همه زبان‌ها و معرفی Sitemap.
- `app/og/route.tsx`: تصویر OG با برند و پالت جلفا.
- `app/api/revalidate/route.ts`: حفظ کامل قرارداد Secret، 401/503/400، Payload (`product|collection|category|post|all`) و Tagها؛ Revalidate مسیرهای محلی و Aliasهای قدیمی. `collection` فقط برای سازگاری Webhook پذیرفته می‌شود.
- `SEO_REVALIDATE_SECRET` فقط سمت سرور است. هدر `X-Robots-Tag` در محیط غیر production حفظ شده است.

## ۱۱. رسانه و پیکربندی

- `next.config.ts` الگوهای تصویر را از `NEXT_PUBLIC_BACKEND_BASE_URL` می‌سازد؛ Hostهای برند قدیمی حذف شدند.
- Audio Proxy فقط Origin تنظیم‌شده Backend را می‌پذیرد.
- Redirectهای قدیمی از `next.config.ts` به `middleware.ts` منتقل شدند تا با Locale Routing تداخل نداشته باشند.

## ۱۲. وابستگی‌های باز

1. واحد/نماد/قالب رسمی ارز و رفتار نهایی قیمت‌های Null.
2. ترجمه رسمی About برای `en/ar/ru` و متن تأییدشده محدودیت خرید بین‌المللی.
3. اطلاعات تماس، آدرس/نقشه (در صورت نیاز)، متون حقوقی و راهنمای ارسال رسمی جلفا.
4. محتوای `meta_tag`، `json_ld`، `breadcrumb_ld` و `/api/seo/site-schema/` در Backend باید برای جلفا و ارز تأیید شود.
5. حفره‌های زبان در Endpointهای بدون `lang` و سیاست نمایش خطاهای Backend.
6. سیاست Slug/زبان نوشته‌های بلاگ؛ رفتار فعلی بر اساس `lang` و فیلد `language` پاسخ است.
7. تست‌های قبلی مربوط به ساختار پیش از بازطراحی هستند و طبق سیاست این مرحله اجرا یا گسترش داده نشدند.
