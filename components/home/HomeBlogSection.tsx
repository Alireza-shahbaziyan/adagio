import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarBlank,
  Coffee,
} from "@phosphor-icons/react/dist/ssr";

import { toDateTimeAttribute } from "@/components/blog/formatDate";
import type { Locale } from "@/lib/i18n/config";
import { formatDateValue } from "@/lib/i18n/format";
import { localizedPath } from "@/lib/i18n/routing";
import { getTranslator } from "@/lib/i18n/server";
import type { Post } from "@/types/posts";
import HomeSectionHeading, { HomeStateCard } from "./HomeSectionHeading";

export default function HomeBlogSection({
  locale,
  posts,
}: {
  locale: Locale;
  posts: Post[] | null;
}) {
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);

  return (
    <section className="border-y border-line-subtle bg-card py-16 text-card-foreground md:py-24">
      <div className="page-container">
        <HomeSectionHeading
          title={t("whBlogTitle")}
          actionHref={href("/blog")}
          actionLabel={t("whBlogAction")}
        />

        {posts === null ? (
          <HomeStateCard
            title={t("blogUnavailableTitle")}
            description={t("blogUnavailableDesc")}
          />
        ) : posts.length === 0 ? (
          <HomeStateCard title={t("blogEmptyTitle")} description={t("blogEmptyDesc")} />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {posts.slice(0, 3).map((post) => (
              <Link
                key={post.id}
                href={href(`/blog/${post.slug}`)}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line-subtle bg-card text-card-foreground shadow-card transition-[border-color,box-shadow,transform] duration-300 hover:border-line hover:shadow-elevated motion-safe:hover:-translate-y-0.5"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  {post.featured_image ? (
                    <Image
                      src={post.featured_image}
                      alt={post.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center text-ink-secondary">
                      <Coffee size={34} weight="duotone" aria-hidden="true" />
                    </span>
                  )}
                  {post.category ? (
                    <span className="absolute start-3 top-3 rounded-full border border-white/20 bg-brand-navy/80 px-3 py-1 text-[11px] font-semibold text-brand-platinum backdrop-blur-md">
                      {post.category}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <time
                    dateTime={toDateTimeAttribute(post.published_at)}
                    className="flex items-center gap-1.5 text-xs font-medium text-ink-secondary"
                  >
                    <CalendarBlank size={14} weight="bold" aria-hidden="true" />
                    {formatDateValue(
                      post.published_at,
                      locale,
                      { year: "numeric", month: "long", day: "numeric" },
                      t("blogDateUnknown"),
                    )}
                  </time>

                  <h3 className="mt-3 line-clamp-2 text-lg font-bold leading-8 text-card-foreground transition-colors group-hover:text-accent">
                    {post.title}
                  </h3>

                  {post.excerpt ? (
                    <p className="mt-2 line-clamp-3 text-sm leading-7 text-ink-secondary">
                      {post.excerpt}
                    </p>
                  ) : null}

                  <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-bold text-card-foreground transition-colors group-hover:text-accent">
                    {t("whReadMore")}
                    <ArrowRight
                      size={15}
                      weight="bold"
                      aria-hidden="true"
                      className="text-accent transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
