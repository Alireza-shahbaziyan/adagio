import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import ArticleScrollButtons from "@/components/blog/ArticleScrollButtons";
import { formatDate } from "@/components/blog/formatDate";
import ProductCard from "@/components/ProductCard/ProductCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAuthorName, getPostCategoryLabel } from "@/lib/blog";
import { toGregorianIso } from "@/lib/seo/dates";
import {
  createNoIndexMetadata,
  createSeoMetadata,
} from "@/lib/seo/metadata";
import {
  createArticlePageNodes,
  createJsonLdGraph,
} from "@/lib/seo/schema";
import { BLOG_PATH, blogPostPath } from "@/lib/seo/site";
import { backend } from "@/utils/getURL";
import {
  Post,
  PostDetail,
  PostsResponse,
} from "@/types/posts";

export const revalidate = 300;

const API_URL = `${backend}/api/blog/posts`;

interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function getPost(slug: string): Promise<PostDetail | null> {
  try {
    const response = await fetch(
      `${API_URL}/${encodeURIComponent(slug)}/`,
      {
        next: {
          revalidate: 300,
          tags: ["posts", `post:${slug}`],
        },
      },
    );

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error("Failed to fetch blog post");
    }

    return response.json() as Promise<PostDetail>;
  } catch {
    return null;
  }
}

async function getPostSlugs(): Promise<string[]> {
  try {
    const response = await fetch(`${API_URL}/?page_size=100`, {
      next: { revalidate: 300, tags: ["posts"] },
    });

    if (!response.ok) {
      return [];
    }

    const data = (await response.json()) as PostsResponse;

    return data.results.map((post: Post) => post.slug);
  } catch {
    return [];
  }
}

export async function generateStaticParams() {
  const slugs = await getPostSlugs();

  return slugs.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return createNoIndexMetadata(
      "مقاله پیدا نشد | آداجیو",
      "این مقاله در مجله آداجیو وجود ندارد.",
    );
  }

  const meta = post.meta_tag;
  const authorName = getAuthorName(post.author);
  const twitterCard =
    meta?.twitter_card === "summary" ||
    meta?.twitter_card === "summary_large_image" ||
    meta?.twitter_card === "player" ||
    meta?.twitter_card === "app"
      ? meta.twitter_card
      : undefined;

  return createSeoMetadata({
    title: meta?.title || post.title,
    description:
      meta?.description || post.excerpt || post.title,
    path: blogPostPath(post.slug),
    image: meta?.og_image || post.featured_image,
    imageAlt: post.title,
    type: "article",
    publishedTime: post.published_at,
    modifiedTime: post.updated_at,
    authors: authorName ? [authorName] : [],
    twitterCard,
    robots: {
      index: meta?.is_indexable !== false,
      follow: true,
    },
  });
}

export default async function BlogPostPage({
  params,
}: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  const relatedProducts = post.related_products ?? [];
  const authorName =
    getAuthorName(post.author) || "نویسنده نامشخص";
  const categoryLabel = getPostCategoryLabel(post);
  const publishedIso = toGregorianIso(post.published_at);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd
        id="article-jsonld"
        data={createJsonLdGraph(createArticlePageNodes(post))}
      />

      {/* Article Header */}
      <article>
        <header className="mx-auto max-w-5xl px-5 pb-12 pt-20 md:px-8 md:pb-10 md:pt-13">
          {/* Breadcrumb */}
          <nav aria-label="مسیر صفحه" className="mb-10">
            <ol className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-foreground"
                >
                  خانه
                </Link>
              </li>

              <li aria-hidden="true">/</li>

              <li>
                <Link
                  href={BLOG_PATH}
                  className="transition-colors hover:text-foreground"
                >
                  مجله آداجیو
                </Link>
              </li>

              <li aria-hidden="true">/</li>

              <li className="text-foreground">{post.title}</li>
            </ol>
          </nav>

          {/* Category */}
          {categoryLabel && (
            <div className="mb-5">
              <span className="inline-flex rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
                {categoryLabel}
              </span>
            </div>
          )}

          {/* Title */}
          <h1 className="max-w-4xl text-4xl font-black leading-[1.35] tracking-tight md:text-6xl">
            {post.title}
          </h1>

          {/* Excerpt */}
          {post.excerpt && (
            <p className="mt-6 max-w-3xl text-base leading-loose text-muted-foreground md:text-lg">
              {post.excerpt}
            </p>
          )}

          {/* Meta */}
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-muted-foreground">
            <span>
              نویسنده:{" "}
              <strong className="font-medium text-foreground">
                {authorName}
              </strong>
            </span>

            <span
              aria-hidden="true"
              className="h-1 w-1 rounded-full bg-muted-foreground/50"
            />

            <time dateTime={publishedIso ?? undefined}>
              {formatDate(post.published_at)}
            </time>

            {post.updated_at !== post.published_at && (
              <>
                <span
                  aria-hidden="true"
                  className="h-1 w-1 rounded-full bg-muted-foreground/50"
                />

                <span>بروزرسانی: {formatDate(post.updated_at)}</span>
              </>
            )}

            <span
              aria-hidden="true"
              className="h-1 w-1 rounded-full bg-muted-foreground/50"
            />

            <span>{post.view_count.toLocaleString("fa-IR")} بازدید</span>
          </div>
        </header>

        {/* Featured Image */}
        {post.featured_image && (
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-card">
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
        )}

        {/* Content */}
        <div className="mx-auto max-w-3xl px-5 py-14 md:px-8 md:py-20">
          <div
            className="
              prose
              prose-invert
              max-w-none

              text-[16px]
              leading-[2.2]
              text-foreground/90

              prose-headings:font-black
              prose-headings:leading-[1.5]
              prose-headings:text-foreground

              prose-h2:mt-14
              prose-h2:text-3xl

              prose-h3:mt-10
              prose-h3:text-2xl

              prose-p:my-6

              prose-a:text-foreground
              prose-a:underline
              prose-a:underline-offset-4

              prose-strong:text-foreground

              prose-blockquote:border-white/20
              prose-blockquote:text-muted-foreground

              prose-img:rounded-[var(--radius-xl)]
              prose-img:border
              prose-img:border-border

              prose-li:marker:text-muted-foreground

              md:text-[17px]
            "
            dangerouslySetInnerHTML={{
              __html: post.content_html,
            }}
          />
        </div>
        {relatedProducts.length > 0 && (
          <section
            id="featured"
            className="relative z-1 bg-primary-foreground  px-5 pb-16 pt-20 md:px-16 md:pb-32 md:pt-40"
          >
            <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="mb-4 text-xs tracking-[1px] text-muted-foreground">
                  این بخش
                </p>
                <h2 className="text-2xl font-black text-foreground md:text-[56px]">
                  محصولات مرتبط{" "}
                </h2>
              </div>
              <Link
                href="/store/collections"
                className="whitespace-nowrap border-b border-white/25 pb-1 text-sm text-muted-foreground"
              >
                مشاهده کالکشن های دیگر
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-8 p-2 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((product, i) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={i === 0}
                />
              ))}
            </div>
          </section>
        )}
        {/* Media */}
        {post.media?.length > 0 && (
          <section
            aria-labelledby="article-media-title"
            className="mx-auto max-w-5xl px-5 pb-20 md:px-8"
          >
            <h2 id="article-media-title" className="mb-8 text-2xl font-black">
              تصاویر مقاله
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {post.media.map((media) => {
                if (media.is_video === true || media.is_video === "true") {
                  return (
                    <video
                      key={media.id}
                      controls
                      preload="metadata"
                      className="w-full rounded-xl border border-border"
                    >
                      <source src={media.file} />
                    </video>
                  );
                }

                return (
                  <div
                    key={media.id}
                    className="relative aspect-4/3 overflow-hidden rounded-xl border border-border bg-card"
                  >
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
        )}

        {/* Footer */}
        <footer className="border-t border-border">
          <div className="mx-auto flex max-w-3xl flex-col gap-6 px-5 py-12 md:flex-row md:items-center md:justify-between md:px-8">
            {categoryLabel && (
              <div>
                <p className="text-xs text-muted-foreground">دسته‌بندی</p>

                <p className="mt-1 font-bold">{categoryLabel}</p>
              </div>
            )}

            <Link
              href={BLOG_PATH}
              className="inline-flex w-fit items-center gap-3 rounded-full border border-border px-5 py-3 text-sm transition-colors hover:bg-white/4"
            >
              <span>بازگشت به مجله</span>

              <span aria-hidden="true">←</span>
            </Link>
          </div>
        </footer>
      </article>

      <ArticleScrollButtons />
    </main>
  );
}
