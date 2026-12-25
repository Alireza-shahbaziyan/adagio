import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import CategoryImage from "@/components/Category/CategoryImage";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import ProductCard from "@/components/ProductCard/ProductCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { LOCALES, isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";
import { createNoIndexMetadata, createSeoMetadata } from "@/lib/seo/metadata";
import {
  createBreadcrumbNode,
  createItemListPageNode,
  createJsonLdGraph,
} from "@/lib/seo/schema";
import {
  CATEGORIES_PATH,
  categoryPath,
  normalizeCanonicalPath,
  productPath,
  PRODUCTS_PATH,
} from "@/lib/seo/site";
import { getCategoryBySlug, getStoreProducts } from "@/lib/store";

export const revalidate = 300;

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

async function resolve(params: PageProps["params"]): Promise<{ locale: Locale; slug: string }> {
  const { locale, slug } = await params;
  return { locale: isLocale(locale) ? locale : "fa", slug };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await resolve(params);
  const { t } = getTranslator(locale);
  const category = await getCategoryBySlug(slug, locale);

  if (!category) {
    return createNoIndexMetadata(t("categoriesNotFoundTitle"), t("categoriesNotFoundDesc"));
  }

  const meta = category.meta_tag;
  return createSeoMetadata({
    title: meta?.title || `${category.title} | ${t("brandName")}`,
    description: meta?.description || category.short_description || category.description || category.title,
    path: categoryPath(category.slug),
    canonicalPath: normalizeCanonicalPath(meta?.canonical_url, categoryPath(category.slug)),
    locale,
    alternatesLocales: LOCALES,
    image: meta?.og_image || category.image,
    imageAlt: category.title,
    robots: { index: category.is_active && meta?.is_indexable !== false, follow: true },
  });
}

export default async function CategoryPage({ params }: PageProps) {
  const { locale, slug } = await resolve(params);
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);

  const [category, products] = await Promise.all([
    getCategoryBySlug(slug, locale),
    getStoreProducts({ locale, category: slug, page: "1", pageSize: 6 }).catch(() => null),
  ]);

  if (!category) notFound();

  const productItems = (products?.results ?? []).map((product) => ({
    name: product.title,
    path: productPath(product.slug),
  }));
  const breadcrumb = createBreadcrumbNode(
    [
      { name: t("home"), path: "/" },
      { name: t("categories"), path: CATEGORIES_PATH },
      { name: category.title, path: categoryPath(category.slug) },
    ],
    locale,
  );
  const pageNode = createItemListPageNode({
    name: category.title,
    description: category.short_description || category.description,
    path: categoryPath(category.slug),
    locale,
    items: productItems,
    breadcrumbId: typeof breadcrumb["@id"] === "string" ? breadcrumb["@id"] : undefined,
  });
  const viewAllHref = `${href(PRODUCTS_PATH)}?category=${encodeURIComponent(category.slug)}`;

  return (
    <>
      <JsonLd id="category-jsonld" data={createJsonLdGraph([breadcrumb, pageNode])} />
      <Navbar variant="default" />

      <main id="main-content" className="min-h-[70vh] bg-background pb-24 text-ink md:pb-0">
        <div className="page-container py-8 md:py-12">
          <nav aria-label={t("breadcrumbLabel")} className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
              <li><Link href={href("/")} className="hover:text-link hover:underline">{t("home")}</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href={href(CATEGORIES_PATH)} className="hover:text-link hover:underline">{t("categories")}</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-ink">{category.title}</li>
            </ol>
          </nav>

          <section className="max-w-4xl">
            <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-6xl">
              {category.title}
            </h1>
            {category.short_description ? (
              <p className="mt-4 max-w-2xl text-base leading-8 text-ink-secondary">
                {category.short_description}
              </p>
            ) : null}
          </section>

          {(category.image || category.image_dark) ? (
            <section className="mt-8 md:mt-10">
              <div className="relative aspect-[21/9] w-full overflow-hidden rounded-3xl border border-line-subtle bg-card">
                <CategoryImage
                  image={category.image}
                  imageDark={category.image_dark}
                  alt={t("categoriesImageAlt", { title: category.title })}
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  priority
                />
              </div>
            </section>
          ) : null}

          {category.description ? (
            <section className="mt-12 max-w-3xl md:mt-16">
              <div className="whitespace-pre-line rounded-2xl border border-line-subtle bg-card p-6 text-sm leading-8 text-card-foreground md:p-8 md:text-base">
                {category.description}
              </div>
            </section>
          ) : null}

          {category.children.length > 0 ? (
            <section className="mt-14 md:mt-20">
              <h2 className="mb-6 font-display text-2xl font-semibold leading-tight text-ink md:text-3xl">
                {t("categoriesChildrenTitle")}
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {category.children.map((child) => (
                  <Link
                    key={child.id}
                    href={href(categoryPath(child.slug))}
                    className="group overflow-hidden rounded-2xl border border-line-subtle bg-card text-card-foreground transition-colors hover:border-line"
                  >
                    <div className="relative h-40 w-full overflow-hidden bg-background">
                      <CategoryImage
                        image={child.image}
                        imageDark={child.image_dark}
                        alt={t("categoriesImageAlt", { title: child.title })}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-xl font-semibold leading-tight text-card-foreground">
                        {child.title}
                      </h3>
                      {child.short_description ? (
                        <p className="mt-2 line-clamp-3 text-sm leading-7 text-ink-secondary">
                          {child.short_description}
                        </p>
                      ) : null}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {products && products.results.length > 0 ? (
            <section className="mt-14 md:mt-20">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-2xl font-semibold leading-tight text-ink md:text-3xl">
                  {t("categoriesProductsTitle")}
                </h2>
                <Link href={viewAllHref} className="btn-secondary">
                  {t("categoriesViewAllProducts")}
                  <ArrowRight size={16} aria-hidden="true" className="rtl:rotate-180" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.results.map((product, index) => (
                  <ProductCard key={product.id} product={product} priority={index === 0} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </main>

      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
