import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import Hero from "@/components/Hero/Hero";
import Reveal from "@/components/Reveal";
import ProductCard from "@/components/ProductCard/ProductCard";
// import BestSellersCarousel from "@/components/BestSellersCarousel";
import NewsletterForm from "@/components/NewsletterForm";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
// import { PRODUCTS } from "@/lib/products";
import { ProductsResponse } from "@/types/products";
import { CustomerGalleryItem, GalleryResponse } from "@/types/gallery";
import { Metadata } from "next";
import { Post, PostsResponse } from "@/types/posts";
import BlogPostCard from "@/components/blog/BlogPostCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { createSeoMetadata } from "@/lib/seo/metadata";
import {
  createHomePageNode,
  createJsonLdGraph,
} from "@/lib/seo/schema";
import {
  CATEGORIES_PATH,
  COLLECTIONS_PATH,
  categoryPath,
  collectionPath,
} from "@/lib/seo/site";
import { getFeaturedCategories, getLatestCollections } from "@/lib/store";
// import ErrorPage from "./error";
export const revalidate = 900; // 15 min;

const REVIEWS = [
  {
    stars: "★★★★★",
    quote:
      "«کیفیت پارچه به‌تنهایی میارزه. سایز  عالیه و طرح بعد از ماه‌ها هنوز رنگش نرفته.»",
    name: "مانا ت.",
  },
  {
    stars: "★★★★★",
    quote: "«ممنونم ازتون که راهنمایی سایز کردید خیلی راضیم.»",
    name: "دنیز ک.",
  },
  {
    stars: "★★★★★",
    quote:
      "این تیشرت خیلیییییی خوشگله 💕😭.»",
    name: "Mooni-P.",
  },
];

export const metadata: Metadata = createSeoMetadata({
  title: "آداجیو | خرید تیشرت موسیقی و طرح‌های مینیمال هنری",
  description:
    "فروشگاه آداجیو؛ خرید تیشرت‌های موسیقی با طراحی مینیمال و هنری، الهام گرفته از خوانندگان و گروه‌های محبوب. تیشرت‌های باکیفیت با چاپ ماندگار و ارسال سریع.",
  path: "/",
});

function SectionState({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="rounded-3xl border border-white/8 bg-[#111111] px-8 py-16 text-center md:py-20">
      <p className="mb-3 text-lg font-bold text-foreground">{title}</p>
      <p className="mx-auto mb-8 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      <Link
        href={href}
        className="inline-block border border-white/25 px-7 py-3 text-sm text-foreground transition-colors hover:border-white/60 hover:bg-white/8"
      >
        {linkLabel}
      </Link>
    </div>
  );
}

export default async function Home() {
  // get products from api

  const [
    ProductResponse,
    GalleryResponse,
    getPostsResponse,
    lastestProductResponse,
    latestCollections,
    categories,
  ] = await Promise.all([
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/products/?featured=true&page=1&page_size=4`,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        next: {
          revalidate: 60 * 60, // 1 hour
        },
      },
    ),
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/gallery/customers/?page=1&page_size=8`,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        next: {
          revalidate: 60 * 60, // 1 hour
        },
      },
    ),
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/blog/posts/?page=1&page_size=4`,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        next: {
          revalidate: 60 * 60, // 1 hour
        },
      },
    ),
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/products/?featured=false&page=1&page_size=4`,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        next: {
          revalidate: 60 * 60, // 1 hour
        },
      },
    ),
    getLatestCollections(2).catch(() => null),
    getFeaturedCategories(8).catch(() => null),
  ]);
  if (!ProductResponse.ok || !getPostsResponse.ok||!lastestProductResponse.ok) {
    console.log(
      `
      ${ProductResponse.ok}   -
      ${getPostsResponse.ok}  - 
      ${lastestProductResponse.ok}   -
      `
    )
    return <div>مشکلی پیش آمده دوباره امتحان کنید . </div>;
  }
  const products: ProductsResponse = await ProductResponse.json();
  const lastestProducts: ProductsResponse = await lastestProductResponse.json();
  const GalleryList: GalleryResponse = await GalleryResponse.json();
  const posts: PostsResponse = await getPostsResponse.json();

  return (
    <div
      dir="rtl"
      lang="fa"
      className="relative min-h-screen overflow-x-hidden bg-primary-foreground text-white"
    >
      <JsonLd
        id="home-jsonld"
        data={createJsonLdGraph([createHomePageNode()])}
      />
      <Navbar variant="home" />

      <Hero />

      <Reveal>
        <section
          id="slogan"
          className="relative z-1 bg-primary-foreground px-5 py-16 text-center md:px-20 md:py-40"
        >
          <div className="mx-auto mb-7   text-9.5 font-black leading-[1.2] text-foreground md:text-[96px]">
            <p>پوشیدنِ احساسات، با الهام از موسیقی و هنر</p>
          </div>
          <p className="mx-auto mb-12 max-w-115 text-base leading-[1.8] text-muted-foreground md:text-xl">
            حال‌وهوای آهنگ‌های موردعلاقه‌ات را بپوش.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/store/collections"
              className="inline-block  bg-foreground md:px-16 md:py-6 px-10 py-4.5 text-[15px] font-bold tracking-[0.3px] text-primary-foreground transition-all hover:scale-[1.04] hover:shadow-[0_8px_30px_rgba(243,243,243,0.22)]"
            >
              مشاهده کالکشن
            </Link>
            <Link
              href="/store"
              className="inline-block  border border-white/35 bg-transparent 
              px-10 md:px-16 md:py-6 py-4.5 text-[15px] font-medium tracking-[0.3px] text-foreground 
              transition-colors hover:border-white/60 hover:bg-white/8"
            >
              محصولات
            </Link>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section
          id="featured"
          className="relative z-1 bg-primary-foreground  px-5 pb-16 pt-20 md:px-16 md:pb-32 md:pt-40"
        >
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mb-4 text-xs tracking-[1px] text-muted-foreground">
                این بخش
              </p>
              <h2 className="text-2xl font-black text-foreground md:text-4xl">
                محصولات ویژه
              </h2>
            </div>
            <Link
              href="/store?featured=true#featured"
              className="whitespace-nowrap border-b border-white/25 pb-1 text-sm text-muted-foreground"
            >
              مشاهده همه دسته بندی ها
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {products.results.map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                interactive
                priority={i === 0}
              />
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section
          id="featured"
          className="relative z-1 bg-primary-foreground  px-5 pb-16 pt-20 md:px-16 md:pb-32 md:pt-40"
        >
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mb-4 text-xs tracking-[1px] text-muted-foreground">
                این بخش
              </p>
              <h2 className="  text-2xl font-black text-foreground md:text-3xl">
                آخرین پست های وبلاگ
              </h2>
            </div>
            <Link
              href="/blog"
              className="whitespace-nowrap border-b border-white/25 pb-1 text-sm text-muted-foreground"
            >
              مشاهده همه پست های وبلاگ
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {posts.results.map((post: Post) => (
              <BlogPostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      </Reveal>
             <Reveal>
        <section
          id="featured"
          className="relative z-1 bg-primary-foreground  px-5 pb-16 pt-20 md:px-16 md:pb-32 md:pt-40"
        >
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mb-4 text-xs tracking-[1px] text-muted-foreground">
                این بخش
              </p>
              <h2 className="  text-[30px] font-black text-foreground md:text-4xl">
                جدیدترین محصولات              </h2>
            </div>
            <Link
              href="/store/categories"
              className="whitespace-nowrap border-b border-white/25 pb-1 text-sm text-muted-foreground"
            >
              مشاهده همه دسته بندی ها
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {lastestProducts.results.map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                interactive
                priority={i === 0}
              />
            ))}
          </div>
        </section>
      </Reveal>

      {/* Latest collections */}
      <Reveal>
        <section
          id="collections"
          aria-labelledby="collections-heading"
          className="px-5 pb-20 md:px-16 md:pb-40"
        >
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mb-4 text-xs tracking-[1px] text-muted-foreground">
                کالکشن‌ها
              </p>
              <h2
                id="collections-heading"
                className="text-[30px] font-black text-foreground md:text-4xl"
              >
                تازه‌ترین کالکشن‌ها
              </h2>
            </div>
            <Link
              href={COLLECTIONS_PATH}
              className="whitespace-nowrap border-b border-white/25 pb-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              مشاهده همه کالکشن‌ها
            </Link>
          </div>

          {latestCollections === null ? (
            <SectionState
              title="دریافت کالکشن‌ها ممکن نشد"
              description="ارتباط با سرور برقرار نشد. لطفاً کمی بعد دوباره سر بزن."
              href={COLLECTIONS_PATH}
              linkLabel="مشاهده همه کالکشن‌ها"
            />
          ) : latestCollections.length === 0 ? (
            <SectionState
              title="کالکشنی برای نمایش نیست"
              description="به‌زودی کالکشن‌های تازه در فروشگاه منتشر می‌شوند."
              href={COLLECTIONS_PATH}
              linkLabel="مشاهده همه کالکشن‌ها"
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {latestCollections.map((collection) => (
                <Link
                  key={collection.id}
                  href={collectionPath(collection.slug)}
                  className="group relative aspect-3/4 max-h-220 w-full overflow-hidden rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                >
                  {collection.image ? (
                    <Image
                      src={collection.image}
                      alt={collection.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover object-center transition-transform duration-900 ease-[cubic-bezier(.16,.8,.24,1)] group-hover:scale-[1.06]"
                      style={{
                        objectPosition: "center 15%",
                        filter: "grayscale(1) brightness(0.55)",
                      }}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[#181818]" />
                  )}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, transparent 40%, rgba(9,9,9,0.88) 100%)",
                    }}
                  />
                  <div className="pointer-events-none absolute inset-x-8 bottom-8">
                    <h3 className="mb-2 text-[26px] font-black leading-tight text-foreground md:text-[36px]">
                      {collection.title}
                    </h3>
                    {collection.short_description && (
                      <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
                        {collection.short_description}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </Reveal>

      {/* Product categories */}
      <Reveal>
        <section
          id="categories"
          aria-labelledby="categories-heading"
          className="px-5 pb-20 md:px-16 md:pb-40"
        >
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mb-4 text-xs tracking-[1px] text-muted-foreground">
                دسته‌بندی‌ها
              </p>
              <h2
                id="categories-heading"
                className="text-[30px] font-black text-foreground md:text-4xl"
              >
                خرید بر اساس دسته‌بندی
              </h2>
            </div>
            <Link
              href={CATEGORIES_PATH}
              className="whitespace-nowrap border-b border-white/25 pb-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              مشاهده همه دسته‌بندی‌ها
            </Link>
          </div>

          {categories === null ? (
            <SectionState
              title="دریافت دسته‌بندی‌ها ممکن نشد"
              description="ارتباط با سرور برقرار نشد. لطفاً کمی بعد دوباره سر بزن."
              href={CATEGORIES_PATH}
              linkLabel="مشاهده همه دسته‌بندی‌ها"
            />
          ) : categories.length === 0 ? (
            <SectionState
              title="دسته‌بندی‌ای برای نمایش نیست"
              description="به‌زودی دسته‌بندی‌های تازه در فروشگاه منتشر می‌شوند."
              href={CATEGORIES_PATH}
              linkLabel="مشاهده همه دسته‌بندی‌ها"
            />
          ) : (
            <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:gap-5">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={categoryPath(category.slug)}
                  className="group relative aspect-4/5 w-[78vw] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/8 bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 sm:w-[44vw] md:w-[calc((100%_-_1.25rem)/2)] lg:w-[calc((100%_-_3.75rem)/4)]"
                >
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.title}
                      fill
                      sizes="(max-width: 640px) 78vw, (max-width: 768px) 44vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(.16,.8,.24,1)] group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[#181818]" />
                  )}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, transparent 45%, rgba(9,9,9,0.9) 100%)",
                    }}
                  />
                  <div className="pointer-events-none absolute inset-x-5 bottom-5">
                    <h3 className="line-clamp-2 text-[21px] font-black leading-tight text-foreground md:text-[24px]">
                      {category.title}
                    </h3>
                    {category.short_description && (
                      <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">
                        {category.short_description}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </Reveal>

      <Reveal>
        <section
          id="story"
          className="grid grid-cols-1 items-center gap-16 px-5 pb-20 md:grid-cols-2 md:px-16 md:pb-40"
        >
          <div className="relative aspect-4/5 overflow-hidden rounded-3xl">
            <Image
              src="/assets/cigsaftersecmerch.webp"
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              style={{ filter: "grayscale(1) contrast(1.05) brightness(0.78)" }}
            />
          </div>
          <div>
            <p className="mb-6 text-xs tracking-[1px] text-muted-foreground">
              داستان ما
            </p>

            <h2 className="mb-8 text-[28px] font-black leading-[1.35] text-foreground md:text-[48px]">
              آداجیو؛ جایی میان موسیقی، خاطره و احساس
            </h2>

            <p className="max-w-120 text-base leading-loose text-muted-foreground">
              آداجیو از یک احساس شروع شد؛ از لحظه‌هایی که یک آهنگ می‌تواند تمام
              یک خاطره را زنده کند. الهام ما از موسیقی‌های آرام، عمیق و ماندگار
              است؛ از نواهایی که در تاریکترین شب ها همراه ما بودند ، فیلم‌های
              فراموش‌نشدنی و داستان‌هایی که در ذهن باقی می‌مانند. هر طرح روایتی
              از یک حس است؛ ترکیبی از مینیمالیسم، نوستالژی و زیبایی لحظه‌هایی که
              دوست داریم دوباره تجربه‌شان کنیم.
            </p>
          </div>
        </section>
      </Reveal>

      {/* <BestSellersCarousel products={products.results} /> */}

      <Reveal>
        <section className="bg-[#111111] px-5 py-16 md:px-16 md:py-28">
          <h2 className="mb-14 text-center   text-[28px] font-black text-foreground md:text-[48px]">
            چه کسانی آن را پوشیده‌اند
          </h2>
          <div className="mx-auto grid max-w-300 grid-cols-1 gap-6 md:grid-cols-3">
            {REVIEWS.map((r) => (
              <div key={r.name} className="rounded-[20px] bg-[#181818] p-8">
                <div
                  style={{ direction: "ltr", textAlign: "right" }}
                  className="mb-5 text-sm tracking-[2px] text-foreground"
                >
                  {r.stars}
                </div>
                <p className="mb-6 text-[15px] leading-[1.9] text-muted-foreground">
                  {r.quote}
                </p>
                <p className="text-sm text-foreground">{r.name}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>
      
      <Reveal>
        <section className="px-5 py-20 md:px-16 md:py-40">
          <div className="mb-14 text-center">
            <p
              style={{ direction: "ltr" }}
              className="mb-4 text-xs tracking-[1px] text-muted-foreground"
            >
              @adagio-style
            </p>
            <h2 className="  text-[28px] font-black text-foreground md:text-[48px]">
              از میان مخاطبان
            </h2>
          </div>
          <div style={{ columns: "4 220px", columnGap: "20px" }}>
            {GalleryList.results.map((item: CustomerGalleryItem) => (
              <div
                key={item.id}
                style={{
                  breakInside: "avoid",
                  marginBottom: 20,
                  borderRadius: 16,
                  aspectRatio: "1 / 1",
                }}
                className="relative overflow-hidden bg-gray-100"
              >
                <Image
                  src={item.image}
                  alt={item.caption}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 25vw"
                />

           
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.35))",
                  }}
                />

                <p className="absolute bottom-3 right-3 z-1 text-xs text-white">
                  {item.customer_name}
                </p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section
          id="newsletter"
          className="bg-[#111111] px-5 py-24 text-center md:px-16 md:py-44"
        >
          <p className="mb-6 text-xs tracking-[1px] text-muted-foreground">
            در سکوت شب بمان
          </p>
          <h2 className="mx-auto mb-10 max-w-200   text-[30px] font-black text-foreground md:text-[64px]">
            اطلاع از تخفیف ها
          </h2>
          <NewsletterForm />
        </section>
      </Reveal>

      <Footer mobileBottomPad />
      <MobileBottomNav />
    </div>
  );
}
