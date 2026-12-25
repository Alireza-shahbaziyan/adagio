import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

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

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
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
    getBlogPostsSafe(locale, { featured: true, ordering: "-published_at", pageSize: 6 }),
    getBlogPostsSafe(locale, { ordering: "-published_at", pageSize: 9 }),
    getBlogPostsSafe(locale, { ordering: "-view_count", pageSize: 6 }),
    getBlogPostsSafe(locale, { period: "week", pageSize: 6 }),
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
      [...featuredPosts, ...latestPosts, ...popularPosts, ...weeklyPosts].map((post) => [
        post.id,
        post,
      ]),
    ).values(),
  );

  return (
    <>
      <JsonLd id="blog-jsonld" data={createJsonLdGraph(createBlogListingNodes(displayedPosts, locale))} />
      <Navbar variant="default" />

      <main id="main-content" className="bg-background text-ink">
        <section className="border-b border-line-subtle">
          <div className="page-container py-10 md:py-16">
            <nav aria-label={t("breadcrumbLabel")} className="mb-8">
              <ol className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                <li><Link href={href("/")} className="hover:text-link hover:underline">{t("home")}</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-ink">{t("blog")}</li>
              </ol>
            </nav>
            <h1 className="max-w-4xl font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-6xl">
              {t("blogTitle")}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-ink-secondary md:text-lg">
              {t("blogDescription")}
            </p>
          </div>
        </section>

        <div className="page-container py-12 md:py-16">
          {allFailed ? (
            <div className="rounded-2xl border border-line-subtle bg-card px-6 py-16 text-center text-card-foreground">
              <p className="text-lg font-bold">{t("blogLoadErrorTitle")}</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink-secondary">{t("blogLoadErrorDesc")}</p>
            </div>
          ) : (
            <div className="space-y-16 md:space-y-24">
              {featuredPosts.length > 0 ? (
                <section aria-labelledby="featured-posts-title">
                  <SectionHeader title={t("blogFeaturedTitle")} description={t("blogFeaturedDesc")} />
                  {heroPost ? <FeaturedPostHero post={heroPost} /> : null}
                  {remainingFeatured.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {remainingFeatured.map((post) => (
                        <BlogPostCard key={post.id} post={post} featured />
                      ))}
                    </div>
                  ) : null}
                </section>
              ) : null}

              <section aria-labelledby="latest-posts-title">
                <SectionHeader title={t("blogLatestTitle")} description={t("blogLatestDesc")} />
                {latestPosts.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {latestPosts.map((post: Post) => (
                      <BlogPostCard key={post.id} post={post} />
                    ))}
                  </div>
                ) : (
                  <EmptyState />
                )}
              </section>

              {weeklyPosts.length > 0 ? (
                <section aria-labelledby="weekly-posts-title">
                  <SectionHeader title={t("blogWeeklyTitle")} description={t("blogWeeklyDesc")} />
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {weeklyPosts.map((post) => (
                      <BlogPostCard key={post.id} post={post} />
                    ))}
                  </div>
                </section>
              ) : null}

              {popularPosts.length > 0 ? (
                <section aria-labelledby="popular-posts-title">
                  <SectionHeader title={t("blogPopularTitle")} description={t("blogPopularDesc")} />
                  <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {popularPosts.map((post, index) => (
                      <PopularPostItem key={post.id} post={post} rank={index + 1} />
                    ))}
                  </ol>
                </section>
              ) : null}

              <section className="rounded-3xl border border-line-subtle bg-card px-6 py-10 text-center text-card-foreground md:px-12 md:py-14">
                <h2 className="font-display text-3xl font-semibold leading-tight text-ink md:text-4xl">
                  {t("ctaTitle")}
                </h2>
                <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-ink-secondary md:text-base">
                  {t("ctaBody")}
                </p>
                <Link href={href("/products")} className="btn-primary mt-7">
                  {t("heroPrimaryCta")}
                  <ArrowRight size={16} aria-hidden="true" className="rtl:rotate-180" />
                </Link>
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
