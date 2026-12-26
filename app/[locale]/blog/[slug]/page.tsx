import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import ProductCard from "@/components/ProductCard/ProductCard";
import ArticleScrollButtons from "@/components/blog/ArticleScrollButtons";
import ReviewsSection from "@/components/Reviews/ReviewsSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAuthorName, getPostCategoryLabel } from "@/lib/blog";
import { getPostBySlug } from "@/lib/blog-data";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";
import { sanitizeBlogHtml } from "@/lib/sanitize-html";
import { createNoIndexMetadata, createSeoMetadata } from "@/lib/seo/metadata";
import { createArticlePageNodes, createJsonLdGraph } from "@/lib/seo/schema";
import { BLOG_PATH, blogPostPath, normalizeCanonicalPath } from "@/lib/seo/site";
import { toGregorianIso } from "@/lib/seo/dates";
import type { PostDetail } from "@/types/posts";

export const revalidate = 3000;

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

function resolvePostLocale(post: PostDetail, fallback: Locale): Locale {
  return post.language && isLocale(post.language) ? post.language : fallback;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);
  const post = await getPostBySlug(slug, locale);

  if (!post) {
    return createNoIndexMetadata(t("blogNotFoundTitle"), t("blogNotFoundDesc"));
  }

  const meta = post.meta_tag;
  const authorName = getAuthorName(post.author);
  const postLocale = resolvePostLocale(post, locale);
  const canonicalPath = normalizeCanonicalPath(
    meta?.canonical_url,
    blogPostPath(post.slug),
  );
  const twitterCard =
    meta?.twitter_card === "summary" || meta?.twitter_card === "summary_large_image"
      ? meta.twitter_card
      : undefined;

  return createSeoMetadata({
    title: meta?.title || post.title,
    description: meta?.description || post.excerpt || post.title,
    path: canonicalPath,
    locale,
    canonicalLocale: postLocale,
    alternatesLocales: [postLocale],
    image: meta?.og_image || post.featured_image,
    imageAlt: post.title,
    type: "article",
    publishedTime: post.published_at,
    modifiedTime: post.updated_at,
    authors: authorName ? [authorName] : [],
    twitterCard,
    robots: {
      index: meta?.is_indexable !== false && postLocale === locale,
      follow: true,
    },
  });
}

export default async function BlogPostPage({ params }: PageProps) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);
  const post = await getPostBySlug(slug, locale);

  if (!post) notFound();

  const postLocale = resolvePostLocale(post, locale);
  const relatedProducts = post.related_products ?? [];
  const authorName = getAuthorName(post.author) || t("blogAuthor");
  const categoryLabel = getPostCategoryLabel(post);
  const publishedIso = toGregorianIso(post.published_at);
  const updatedIso = toGregorianIso(post.updated_at);
  const safeHtml = sanitizeBlogHtml(post.content_html ?? "");

  return (
    <>
      <JsonLd id="article-jsonld" data={createJsonLdGraph(createArticlePageNodes(post, postLocale))} />
      <Navbar variant="default" />

      <main id="main-content" className="bg-background text-ink">
        <article>
          <header className="page-container max-w-5xl pb-10 pt-10 md:pb-12 md:pt-16">
            <nav aria-label={t("breadcrumbLabel")} className="mb-8">
              <ol className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                <li><Link href={href("/")} className="hover:text-link hover:underline">{t("home")}</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link href={href(BLOG_PATH)} className="hover:text-link hover:underline">{t("blog")}</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-ink">{post.title}</li>
              </ol>
            </nav>

            {categoryLabel ? (
              <div className="mb-5">
                <span className="inline-flex rounded-full border border-line-subtle bg-card px-3 py-1 text-xs text-card-foreground">
                  {categoryLabel}
                </span>
              </div>
            ) : null}

            <h1 className="max-w-4xl font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-6xl">
              {post.title}
            </h1>

            {post.excerpt ? (
              <p className="mt-6 max-w-3xl text-base leading-8 text-ink-secondary md:text-lg md:leading-9">
                {post.excerpt}
              </p>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-secondary">
              <span>
                {t("blogAuthor")}: <strong className="font-semibold text-ink">{authorName}</strong>
              </span>
              <span aria-hidden="true">/</span>
              <time dateTime={publishedIso ?? undefined}>{publishedIso ? new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : locale, { year: "numeric", month: "long", day: "numeric" }).format(new Date(publishedIso)) : t("blogDateUnknown")}</time>
              {updatedIso && updatedIso !== publishedIso ? (
                <>
                  <span aria-hidden="true">/</span>
                  <span>
                    {t("blogUpdatedAt", {
                      date: new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : locale, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }).format(new Date(updatedIso)),
                    })}
                  </span>
                </>
              ) : null}
              <span aria-hidden="true">/</span>
              <span>{t("blogViews", { count: new Intl.NumberFormat(locale === "fa" ? "fa-IR" : locale).format(post.view_count) })}</span>
            </div>
          </header>

          {post.featured_image ? (
            <div className="page-container max-w-7xl">
              <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-line-subtle bg-card">
                <Image
                  src={post.featured_image}
                  alt={post.title}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 1200px"
                  className="object-cover"
                />
              </div>
            </div>
          ) : null}

          <div className="mx-auto max-w-3xl px-5 py-12 md:px-8 md:py-16">
            <div
              dir={postLocale === "fa" || postLocale === "ar" ? "rtl" : "ltr"}
              lang={postLocale}
              className="prose prose-neutral max-w-none text-[16px] leading-[2.1] text-ink prose-headings:font-bold prose-headings:text-ink prose-p:my-5 prose-a:text-link prose-a:underline prose-a:underline-offset-4 prose-strong:text-ink prose-blockquote:border-line prose-blockquote:text-ink-secondary prose-img:rounded-2xl prose-li:marker:text-ink-secondary md:text-[17px]"
              dangerouslySetInnerHTML={{ __html: safeHtml }}
            />
          </div>

          <div className="mx-auto max-w-5xl px-5 pb-12 md:px-8 md:pb-16">
            <ReviewsSection
              target={{ type: "post", slug: post.slug }}
              title={post.title}
              allowComments={post.allow_comments}
            />
          </div>

          {relatedProducts.length > 0 ? (
            <section className="border-t border-line-subtle bg-card py-14 text-card-foreground md:py-20">
              <div className="page-container">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                  <h2 className="font-display text-3xl font-semibold leading-tight text-ink md:text-4xl">
                    {t("blogRelatedProducts")}
                  </h2>
                  <Link href={href("/products")} className="btn-secondary">
                    {t("viewAll")}
                    <ArrowRight size={16} aria-hidden="true" className="rtl:rotate-180" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {relatedProducts.map((product, index) => (
                    <ProductCard key={product.id} product={product} priority={index === 0} />
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          {post.media?.length > 0 ? (
            <section className="page-container max-w-5xl py-12 md:py-16">
              <h2 className="mb-8 font-display text-2xl font-semibold text-ink md:text-3xl">
                {t("blogMediaTitle")}
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {post.media.map((media) => {
                  if (media.is_video === true || media.is_video === "true") {
                    return (
                      <video
                        key={media.id}
                        controls
                        preload="metadata"
                        className="w-full rounded-2xl border border-line-subtle"
                      >
                        <source src={media.file} />
                      </video>
                    );
                  }
                  return (
                    <div key={media.id} className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line-subtle bg-card">
                      <Image
                        src={media.file}
                        alt={media.alt_text || post.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          <footer className="border-t border-line-subtle">
            <div className="page-container flex max-w-5xl flex-col gap-5 py-10 sm:flex-row sm:items-center sm:justify-between">
              {categoryLabel ? (
                <div>
                  <p className="text-xs text-ink-secondary">{t("blogCategory")}</p>
                  <p className="mt-1 font-bold text-ink">{categoryLabel}</p>
                </div>
              ) : <span />}
              <Link href={href(BLOG_PATH)} className="btn-secondary w-fit">
                <ArrowRight size={16} aria-hidden="true" className="rotate-180 rtl:rotate-0" />
                {t("blogBackToBlog")}
              </Link>
            </div>
          </footer>
        </article>

        <ArticleScrollButtons />
      </main>

      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
