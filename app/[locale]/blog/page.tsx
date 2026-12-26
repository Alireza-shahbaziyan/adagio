
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpLeft,
  BookOpen,
  Coffee,
  MoveUpRight,
} from "lucide-react";

import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import BlogPostCard from "@/components/blog/BlogPostCard";
import EmptyState from "@/components/blog/EmptyState";
import FeaturedPostHero from "@/components/blog/FeaturedPostHero";
import PopularPostItem from "@/components/blog/PopularPostItem";
import SectionHeader from "@/components/blog/SectionHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { getBlogPostsSafe } from "@/lib/blog-data";
import { LOCALES, isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";
import { createSeoMetadata } from "@/lib/seo/metadata";
import { createBlogListingNodes, createJsonLdGraph } from "@/lib/seo/schema";
import type { Post } from "@/types/posts";

export const revalidate = 300;

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);

  return createSeoMetadata({
    title: t("blogMetaTitle"),
    description: t("blogMetaDescription"),
    path: "/blog",
    locale,
    alternatesLocales: LOCALES,
  });
}

export default async function BlogPage({ params }: PageProps) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);

  const [featured, latest, popular, weekly] = await Promise.all([
    getBlogPostsSafe(locale, {
      featured: true,
      ordering: "-published_at",
      pageSize: 6,
    }),
    getBlogPostsSafe(locale, {
      ordering: "-published_at",
      pageSize: 9,
    }),
    getBlogPostsSafe(locale, {
      ordering: "-view_count",
      pageSize: 6,
    }),
    getBlogPostsSafe(locale, {
      period: "week",
      pageSize: 6,
    }),
  ]);

  const allFailed = !featured && !latest && !popular && !weekly;

  const featuredPosts = featured ?? [];
  const latestPosts = latest ?? [];
  const popularPosts = popular ?? [];
  const weeklyPosts = weekly ?? [];

  const heroPost = featuredPosts[0] ?? null;
  const remainingFeatured = heroPost ? featuredPosts.slice(1, 6) : [];

  const displayedPosts = Array.from(
    new Map(
      [...featuredPosts, ...latestPosts, ...popularPosts, ...weeklyPosts].map(
        (post) => [post.id, post],
      ),
    ).values(),
  );

  return (
    <>
      <JsonLd
        id="blog-jsonld"
        data={createJsonLdGraph(
          createBlogListingNodes(displayedPosts, locale),
        )}
      />

      <Navbar variant="default" />

      <main id="main-content" className="overflow-hidden bg-background text-ink">
        {/* Editorial Header */}
        <section className="relative border-b border-line-subtle">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute -end-32 -top-40 size-[420px] rounded-full bg-accent/[0.045] blur-3xl" />
            <div className="absolute -start-40 bottom-0 size-80 rounded-full bg-surface-elevated/70 blur-3xl" />
          </div>

          <div className="page-container relative py-10 md:py-16 lg:py-20">
            <nav aria-label={t("breadcrumbLabel")} className="mb-12">
              <ol className="flex items-center gap-2 text-xs text-ink-secondary">
                <li>
                  <Link
                    href={href("/")}
                    className="transition-colors hover:text-link"
                  >
                    {t("home")}
                  </Link>
                </li>
                <li aria-hidden="true" className="opacity-40">
                  /
                </li>
                <li className="font-medium text-ink">{t("blog")}</li>
              </ol>
            </nav>

            <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto] lg:gap-16">
              <div className="max-w-4xl">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-line-subtle bg-card/70 px-3 py-1.5 text-xs font-medium text-ink-secondary backdrop-blur-sm">
                  <Coffee size={14} className="text-accent" />
                  <span>{t("blog")}</span>
                </div>

                <h1 className="max-w-4xl font-display text-4xl font-semibold leading-[1.2] tracking-tight text-ink sm:text-5xl md:text-6xl lg:text-7xl">
                  {t("blogTitle")}
                  <span
                    aria-hidden="true"
                    className="ms-2 inline-block text-accent"
                  >
                    .
                  </span>
                </h1>

                <p className="mt-6 max-w-2xl text-sm leading-8 text-ink-secondary sm:text-base md:text-lg">
                  {t("blogDescription")}
                </p>
              </div>

              <div className="hidden min-w-36 flex-col items-start gap-3 border-s border-line-subtle ps-6 pb-2 lg:flex">
                <BookOpen size={25} strokeWidth={1.3} className="text-accent" />
                <span className="text-xs font-medium text-ink-secondary">
                  {t("blogFeaturedTitle")}
                </span>
                <div className="h-px w-12 bg-accent/60" />
                <span className="font-display text-4xl font-semibold tracking-tight text-ink">
                  01
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="page-container py-12 md:py-16 lg:py-20">
          {allFailed ? (
            <div className="rounded-3xl border border-line-subtle bg-card px-6 py-20 text-center">
              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-surface text-accent">
                <BookOpen size={25} strokeWidth={1.5} />
              </div>

              <p className="text-lg font-semibold text-ink">
                {t("blogLoadErrorTitle")}
              </p>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-ink-secondary">
                {t("blogLoadErrorDesc")}
              </p>
            </div>
          ) : (
            <div className="space-y-20 md:space-y-28">
              {/* Featured Stories */}
              {featuredPosts.length > 0 && (
                <section aria-labelledby="featured-posts-title">
                  <div className="mb-8 flex items-end justify-between gap-4 md:mb-10">
                    <div className="min-w-0 flex-1">
                      <SectionHeader
                        title={t("blogFeaturedTitle")}
                        description={t("blogFeaturedDesc")}
                      />
                    </div>

                    <span
                      aria-hidden="true"
                      className="hidden shrink-0 font-display text-5xl font-semibold text-line-subtle sm:block md:text-7xl"
                    >
                      01
                    </span>
                  </div>

                  {heroPost && (
                    <div className="relative">
                      <div
                        aria-hidden="true"
                        className="absolute -inset-2 -z-10 rounded-[2rem] bg-surface/70"
                      />
                      <FeaturedPostHero post={heroPost} />
                    </div>
                  )}

                  {remainingFeatured.length > 0 && (
                    <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                      {remainingFeatured.map((post, index) => (
                        <div key={post.id} className="relative">
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-3 end-0 font-display text-5xl font-semibold text-line-subtle/60"
                          >
                            {String(index + 2).padStart(2, "0")}
                          </div>
                          <BlogPostCard post={post} featured />
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* Latest Articles */}
              <section aria-labelledby="latest-posts-title">
                <div className="mb-8 flex items-end justify-between gap-4 md:mb-10">
                  <div className="min-w-0 flex-1">
                    <SectionHeader
                      title={t("blogLatestTitle")}
                      description={t("blogLatestDesc")}
                    />
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden shrink-0 font-display text-5xl font-semibold text-line-subtle sm:block md:text-7xl"
                  >
                    02
                  </span>
                </div>

                {latestPosts.length > 0 ? (
                  <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
                    {latestPosts.map((post: Post, index) => (
                      <div key={post.id} className="min-w-0">
                        <div className="mb-3 flex items-center justify-between border-b border-line-subtle pb-2">
                          <span className="text-[11px] font-medium tracking-wider text-ink-secondary">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="h-px w-8 bg-accent/50" />
                        </div>

                        <BlogPostCard post={post} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState />
                )}
              </section>

              {/* Weekly Selection */}
              {weeklyPosts.length > 0 && (
                <section
                  aria-labelledby="weekly-posts-title"
                  className="relative"
                >
                  <div className="relative overflow-hidden rounded-[2rem] border border-line-subtle bg-surface px-5 py-8 sm:px-8 md:px-10 md:py-12">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -end-24 -top-32 size-80 rounded-full border border-line-subtle/70"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -end-12 -top-20 size-56 rounded-full border border-line-subtle/70"
                    />

                    <div className="relative">
                      <div className="mb-8 flex items-end justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <SectionHeader
                            title={t("blogWeeklyTitle")}
                            description={t("blogWeeklyDesc")}
                          />
                        </div>

                        <span className="hidden shrink-0 text-xs font-semibold tracking-widest text-accent sm:block">
                          WEEKLY
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {weeklyPosts.map((post) => (
                          <BlogPostCard key={post.id} post={post} />
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Popular Articles */}
              {popularPosts.length > 0 && (
                <section aria-labelledby="popular-posts-title">
                  <div className="mb-8 flex items-end justify-between gap-4 md:mb-10">
                    <div className="min-w-0 flex-1">
                      <SectionHeader
                        title={t("blogPopularTitle")}
                        description={t("blogPopularDesc")}
                      />
                    </div>

                    <span
                      aria-hidden="true"
                      className="hidden shrink-0 font-display text-5xl font-semibold text-line-subtle sm:block md:text-7xl"
                    >
                      03
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {popularPosts.map((post, index) => (
                      <div
                        key={post.id}
                        className="group relative min-w-0 overflow-hidden rounded-2xl border border-line-subtle bg-card transition-colors duration-200 hover:border-accent/30 hover:bg-surface"
                      >
                        <div className="absolute inset-y-0 start-0 w-1 origin-bottom scale-y-0 bg-accent transition-transform duration-300 group-hover:scale-y-100" />

                        <div className="flex items-center gap-3 p-3 sm:p-4">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface font-display text-lg font-semibold text-ink-secondary transition-colors group-hover:bg-accent/10 group-hover:text-accent">
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <div className="min-w-0 flex-1">
                            <PopularPostItem
                              post={post}
                              rank={index + 1}
                            />
                          </div>

                          <MoveUpRight
                            size={15}
                            className="shrink-0 text-ink-secondary opacity-50 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent group-hover:opacity-100"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Brand CTA */}
              <section className="relative isolate overflow-hidden rounded-[2rem] border border-line-subtle bg-card">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
                >
                  <div className="absolute -end-28 -top-36 size-96 rounded-full border border-accent/10" />
                  <div className="absolute -end-12 -top-20 size-64 rounded-full border border-accent/10" />
                  <div className="absolute -bottom-40 -start-24 size-80 rounded-full bg-accent/[0.07] blur-3xl" />
                </div>

                <div className="grid items-center gap-10 px-6 py-12 sm:px-10 md:px-14 md:py-16 lg:grid-cols-[1fr_auto] lg:gap-16">
                  <div className="max-w-2xl">
                    <div className="mb-6 inline-flex size-12 items-center justify-center rounded-2xl border border-line-subtle bg-surface text-accent">
                      <Coffee size={23} strokeWidth={1.5} />
                    </div>

                    <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl lg:text-5xl">
                      {t("ctaTitle")}
                    </h2>

                    <p className="mt-5 max-w-xl text-sm leading-8 text-ink-secondary md:text-base">
                      {t("ctaBody")}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-4 lg:items-end">
                    <Link
                      href={href("/products")}
                      className="btn-primary inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-7"
                    >
                      {t("heroPrimaryCta")}
                      <ArrowRight
                        size={17}
                        aria-hidden="true"
                        className="rtl:rotate-180"
                      />
                    </Link>

                    <span className="text-xs text-ink-secondary">
                      <ArrowUpLeft
                        size={13}
                        className="me-1 inline-block rtl:rotate-180"
                        aria-hidden="true"
                      />
                      {t("blog")}
                    </span>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
