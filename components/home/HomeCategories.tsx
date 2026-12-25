import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";

import CategoryImage from "@/components/Category/CategoryImage";
import type { Locale } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/routing";
import { getTranslator } from "@/lib/i18n/server";
import type { CategoryList } from "@/types/category";
import HomeSectionHeading, { HomeStateCard } from "./HomeSectionHeading";

export default function HomeCategories({
  locale,
  categories,
}: {
  locale: Locale;
  categories: CategoryList[] | null;
}) {
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);

  return (
    <section className="border-y border-line-subtle bg-card py-16 text-card-foreground md:py-24">
      <div className="page-container">
        <HomeSectionHeading
          title={t("whCategoriesTitle")}
          actionHref={href("/categories")}
          actionLabel={t("whCategoriesAction")}
        />

        {categories === null ? (
          <HomeStateCard
            title={t("categoriesUnavailableTitle")}
            description={t("categoriesUnavailableDesc")}
          />
        ) : categories.length === 0 ? (
          <HomeStateCard
            title={t("categoriesEmptyTitle")}
            description={t("categoriesEmptyDesc")}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.id}
                href={href(`/categories/${category.slug}`)}
                className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-line-subtle bg-background"
              >
                <CategoryImage
                  image={category.image}
                  imageDark={category.image_dark}
                  alt={t("categoriesImageAlt", { title: category.title })}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/35 to-transparent"
                />
                <span className="absolute end-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/15 text-white backdrop-blur-md transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground">
                  <ArrowUpRight
                    size={18}
                    weight="bold"
                    aria-hidden="true"
                    className="rtl:-scale-x-100"
                  />
                </span>
                <div className="absolute inset-x-5 bottom-5">
                  <h3 className="font-display text-2xl font-semibold leading-tight text-white">
                    {category.title}
                  </h3>
                  {category.short_description ? (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-brand-platinum">
                      {category.short_description}
                    </p>
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
