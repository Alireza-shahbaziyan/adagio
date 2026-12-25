import type { Metadata } from "next";
import Link from "next/link";

import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import StoreView from "@/components/StoreView";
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
import { PRODUCTS_PATH, productPath } from "@/lib/seo/site";
import {
  getStoreCategories,
  getStoreProducts,
  parseFeaturedParam,
  parseInStockParam,
  parsePageParam,
  resolveOrdering,
} from "@/lib/store";
import type { CategoryList } from "@/types/category";

export const revalidate = 300;

type RawSearchParams = Record<string, string | string[] | undefined>;

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function resolveLocale(params: PageProps["params"]): Promise<Locale> {
  const { locale } = await params;
  return isLocale(locale) ? locale : "fa";
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { t } = getTranslator(locale);
  return createSeoMetadata({
    title: `${t("productsTitle")} | ${t("brandName")}`,
    description: t("productsDescription"),
    path: PRODUCTS_PATH,
    locale,
    alternatesLocales: LOCALES,
  });
}

export default async function ProductsPage({ params, searchParams }: PageProps) {
  const locale = await resolveLocale(params);
  const raw = await searchParams;
  const { t } = getTranslator(locale);

  const queryState = {
    search: first(raw.search),
    category: first(raw.category),
    featured: parseFeaturedParam(first(raw.featured)),
    in_stock: parseInStockParam(first(raw.in_stock)),
    ordering: resolveOrdering(first(raw.ordering)),
    page: first(raw.page),
  };

  const [productsResult, categoriesResult] = await Promise.all([
    getStoreProducts({
      locale,
      search: queryState.search,
      category: queryState.category,
      featured: queryState.featured,
      inStock: queryState.in_stock,
      ordering: queryState.ordering,
      page: queryState.page,
    }).catch(() => null),
    getStoreCategories({ locale, pageSize: 100 }).catch((): CategoryList[] => []),
  ]);

  if (!productsResult) {
    return (
      <>
        <Navbar variant="default" />
        <main id="main-content" className="flex min-h-[70vh] items-center justify-center bg-background px-5 py-16 pb-24 text-ink md:pb-16">
          <section className="w-full max-w-xl rounded-2xl border border-line-subtle bg-card p-8 text-center text-card-foreground">
            <h1 className="font-display text-3xl font-semibold leading-tight text-ink">
              {t("productsLoadErrorTitle")}
            </h1>
            <p className="mt-3 text-sm leading-7 text-ink-secondary">{t("productsLoadErrorDesc")}</p>
            <Link href={localizedPath(locale, "/products")} className="btn-primary mt-7">
              {t("retry")}
            </Link>
          </section>
        </main>
        <Footer mobileBottomPad />
        <MobileBottomNav />
      </>
    );
  }
  const products = productsResult;

  const breadcrumb = createBreadcrumbNode(
    [
      { name: t("home"), path: "/" },
      { name: t("products"), path: PRODUCTS_PATH },
    ],
    locale,
  );
  const breadcrumbId = typeof breadcrumb["@id"] === "string" ? breadcrumb["@id"] : undefined;
  const pageNode = createItemListPageNode({
    name: t("productsTitle"),
    description: t("productsDescription"),
    path: PRODUCTS_PATH,
    locale,
    items: products.results.map((product) => ({
      name: product.title,
      path: productPath(product.slug),
    })),
    breadcrumbId,
  });

  return (
    <>
      <JsonLd id="products-jsonld" data={createJsonLdGraph([breadcrumb, pageNode])} />
      <Navbar variant="default" />
      <main id="main-content" className="min-h-[70vh] bg-background pb-24 text-ink md:pb-0">
        <StoreView
          locale={locale}
          title={t("productsTitle")}
          description={t("productsDescription")}
          breadcrumb={[
            { label: t("home"), href: "/" },
            { label: t("products") },
          ]}
          categories={categoriesResult}
          products={products}
          currentPage={parsePageParam(queryState.page)}
          queryState={{
            search: queryState.search,
            category: queryState.category,
            featured: queryState.featured,
            in_stock: queryState.in_stock,
            ordering: queryState.ordering,
            page: queryState.page,
          }}
        />
      </main>
      <Footer mobileBottomPad />
      <MobileBottomNav />
    </>
  );
}
