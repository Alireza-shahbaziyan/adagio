import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import CategoryImage from "@/components/Category/CategoryImage";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import { JsonLd } from "@/components/seo/JsonLd";
import { LOCALES, isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";
import { createSeoMetadata } from "@/lib/seo/metadata";
import {
  createBreadcrumbNode,
  createItemListPageNode,
  createJsonLdGraph,
} from "@/lib/seo/schema";
import { CATEGORIES_PATH, categoryPath } from "@/lib/seo/site";
import { getStoreCategories } from "@/lib/store";
import type { CategoryList } from "@/types/category";

export const revalidate = 300;

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function resolveLocale(params: PageProps["params"]): Promise<Locale> {
  const { locale } = await params;
  return isLocale(locale) ? locale : "fa";
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { t } = getTranslator(locale);
  return createSeoMetadata({
    title: `${t("categoriesTitle")} | ${t("brandName")}`,
    description: t("categoriesMetaDescription"),
    path: CATEGORIES_PATH,
    locale,
    alternatesLocales: LOCALES,
  });
}

export default async function CategoriesPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);
  const categories: CategoryList[] | null = await getStoreCategories({ locale, pageSize: 100 }).catch(
    () => null,
  );

  const breadcrumb = createBreadcrumbNode(
    [
      { name: t("home"), path: "/" },
      { name: t("categories"), path: CATEGORIES_PATH },
    ],
    locale,
  );
  const pageNode = createItemListPageNode({
    name: t("categoriesTitle"),
    description: t("categoriesDescription"),
    path: CATEGORIES_PATH,
    locale,
    items: (categories ?? []).map((category) => ({
      name: category.title,
      path: categoryPath(category.slug),
    })),
    breadcrumbId: typeof breadcrumb["@id"] === "string" ? breadcrumb["@id"] : undefined,
  });

  return (
    <>
      <JsonLd id="categories-jsonld" data={createJsonLdGraph([breadcrumb, pageNode])} />
      <Navbar variant="default" />

      <main id="main-content" className="min-h-[70vh] bg-background pb-24 text-ink md:pb-0">
        <div className="page-container py-8 md:py-12">
          <nav aria-label={t("breadcrumbLabel")} className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
              <li><Link href={href("/")} className="hover:text-link hover:underline">{t("home")}</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-ink">{t("categories")}</li>
            </ol>
          </nav>

          <div className="mb-10 max-w-3xl">
            <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-6xl">
              {t("categoriesTitle")}
            </h1>
            <p className="mt-4 text-sm leading-7 text-ink-secondary md:text-base">
              {t("categoriesDescription")}
            </p>
          </div>

          {categories === null ? (
            <div className="rounded-2xl border border-line-subtle bg-card px-6 py-16 text-center text-card-foreground">
              <p className="text-lg font-bold">{t("categoriesLoadErrorTitle")}</p>
              <p className="mt-2 mb-7 text-sm text-ink-secondary">{t("categoriesLoadErrorDesc")}</p>
              <Link href={href("/categories")} className="btn-primary">{t("retry")}</Link>
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-2xl border border-line-subtle bg-card px-6 py-16 text-center text-card-foreground">
              <p className="text-lg font-bold">{t("categoriesEmptyTitle")}</p>
              <p className="mt-2 text-sm text-ink-secondary">{t("categoriesEmptyDesc")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={href(categoryPath(category.slug))}
                  className="group overflow-hidden rounded-2xl border border-line-subtle bg-card text-card-foreground transition-colors hover:border-line"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-background">
                    <CategoryImage
                      image={category.image}
                      imageDark={category.image_dark}
                      alt={t("categoriesImageAlt", { title: category.title })}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-2xl font-semibold leading-tight text-card-foreground">
                        {category.title}
                      </h2>
                      <ArrowRight size={18} aria-hidden="true" className="mt-1 shrink-0 text-ink-secondary transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                    </div>
                    {category.short_description ? (
                      <p className="mt-2 line-clamp-2 text-sm leading-7 text-ink-secondary">
                        {category.short_description}
                      </p>
                    ) : null}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
