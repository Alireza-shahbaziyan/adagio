"use client";

import Image from "next/image";
import Link from "next/link";

import { useI18n } from "@/lib/i18n/client";
import type { Post } from "@/types/posts";
import { toDateTimeAttribute } from "./formatDate";

export default function PopularPostItem({ post, rank }: { post: Post; rank: number }) {
  const { t, href, formatDate, formatNumber } = useI18n();

  return (
    <li className="group h-full">
      <Link
        href={href(`/blog/${post.slug}`)}
        className="flex h-full items-center gap-4 rounded-2xl border border-line-subtle bg-card p-4 text-card-foreground transition-colors hover:border-line"
      >
        <span aria-hidden="true" className="w-8 shrink-0 text-center font-display text-2xl font-semibold tabular-nums text-ink-secondary md:text-3xl">
          {formatNumber(rank)}
        </span>

        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-background md:h-20 md:w-20">
          {post.featured_image ? (
            <Image src={post.featured_image} alt={post.title} fill sizes="80px" className="object-cover" />
          ) : (
            <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--line-subtle),transparent_60%)]" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-sm font-bold leading-7 text-card-foreground md:text-base">{post.title}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
            <time dateTime={toDateTimeAttribute(post.published_at)}>{formatDate(post.published_at)}</time>
            <span aria-hidden="true">/</span>
            <span>{t("blogViews", { count: formatNumber(post.view_count) })}</span>
          </div>
        </div>
      </Link>
    </li>
  );
}
