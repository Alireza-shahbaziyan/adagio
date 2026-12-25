"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getPostCategoryLabel } from "@/lib/blog";
import { useI18n } from "@/lib/i18n/client";
import type { Post } from "@/types/posts";
import { toDateTimeAttribute } from "./formatDate";

export default function FeaturedPostHero({ post }: { post: Post }) {
  const { t, href, formatDate } = useI18n();
  const categoryLabel = getPostCategoryLabel({ category: post.category });

  return (
    <article className="group mb-10 md:mb-14">
      <Link
        href={href(`/blog/${post.slug}`)}
        className="grid overflow-hidden rounded-3xl border border-line-subtle bg-card text-card-foreground transition-colors hover:border-line md:grid-cols-2"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-background md:aspect-auto md:min-h-[360px]">
          {post.featured_image ? (
            <Image
              src={post.featured_image}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--line-subtle),transparent_60%)]" />
          )}
          <span className="absolute start-4 top-4 rounded-full bg-action px-3 py-1 text-xs font-bold text-action-foreground">
            {t("blogFeaturedBadge")}
          </span>
        </div>

        <div className="flex flex-col justify-center gap-4 p-6 md:p-10">
          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
            {categoryLabel ? (
              <span className="rounded-full border border-line-subtle px-3 py-1">{categoryLabel}</span>
            ) : null}
            <time dateTime={toDateTimeAttribute(post.published_at)}>{formatDate(post.published_at)}</time>
          </div>

          <h3 className="font-display text-2xl font-semibold leading-tight text-card-foreground md:text-4xl">
            {post.title}
          </h3>

          {post.excerpt ? (
            <p className="line-clamp-3 text-sm leading-7 text-ink-secondary md:text-base">{post.excerpt}</p>
          ) : null}

          <div className="mt-2 flex items-center justify-between border-t border-line-subtle pt-4 text-sm font-medium text-ink-secondary">
            <span>{t("blogReadMore")}</span>
            <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
          </div>
        </div>
      </Link>
    </article>
  );
}
