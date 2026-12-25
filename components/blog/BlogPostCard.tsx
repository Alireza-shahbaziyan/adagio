"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getPostCategoryLabel } from "@/lib/blog";
import { useI18n } from "@/lib/i18n/client";
import type { Post } from "@/types/posts";
import { toDateTimeAttribute } from "./formatDate";

export default function BlogPostCard({
  post,
  featured = false,
}: {
  post: Post;
  featured?: boolean;
}) {
  const { t, href, formatDate, formatNumber } = useI18n();
  const categoryLabel = getPostCategoryLabel({ category: post.category });

  return (
    <article className="group h-full">
      <Link
        href={href(`/blog/${post.slug}`)}
        className="flex h-full flex-col overflow-hidden rounded-2xl border border-line-subtle bg-card text-card-foreground transition-colors hover:border-line"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-background">
          {post.featured_image ? (
            <Image
              src={post.featured_image}
              alt={post.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--line-subtle),transparent_60%)]" />
          )}

          {categoryLabel ? (
            <span className="absolute start-3 top-3 rounded-full border border-line-subtle bg-card/90 px-3 py-1 text-xs font-medium text-ink backdrop-blur-md">
              {categoryLabel}
            </span>
          ) : null}
          {featured ? (
            <span className="absolute end-3 top-3 rounded-full bg-action px-3 py-1 text-xs font-bold text-action-foreground">
              {t("blogFeaturedBadge")}
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-5 md:p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
            <time dateTime={toDateTimeAttribute(post.published_at)}>{formatDate(post.published_at)}</time>
            <span aria-hidden="true">/</span>
            <span>{t("blogViews", { count: formatNumber(post.view_count) })}</span>
          </div>

          <h2 className="mb-3 line-clamp-2 text-lg font-bold leading-8 text-card-foreground md:text-xl">
            {post.title}
          </h2>

          {post.excerpt ? (
            <p className="line-clamp-3 text-sm leading-7 text-ink-secondary">{post.excerpt}</p>
          ) : null}

          <div className="mt-auto flex items-center justify-between border-t border-line-subtle pt-4 text-xs font-medium text-ink-secondary">
            <span>{t("blogReadMore")}</span>
            <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
          </div>
        </div>
      </Link>
    </article>
  );
}
