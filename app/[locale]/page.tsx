import type { Metadata } from "next";

import HomeBlogSection from "@/components/home/HomeBlogSection";
import HomeCategories from "@/components/home/HomeCategories";
import HomeFaq from "@/components/home/HomeFaq";
import HomeFooter from "@/components/home/HomeFooter";
import HomeHeader from "@/components/home/HomeHeader";
import HomeHero from "@/components/home/HomeHero";
import HomeNewsletter from "@/components/home/HomeNewsletter";
import HomeProductSection from "@/components/home/HomeProductSection";
import HomePromoBanner from "@/components/home/HomePromoBanner";
import HomeTrustBar from "@/components/home/HomeTrustBar";
import HomeWhyChoose from "@/components/home/HomeWhyChoose";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import { JsonLd } from "@/components/seo/JsonLd";
import { BRAND } from "@/lib/brand";
import { getBlogPostsSafe } from "@/lib/blog-data";
import { resolveHomeAssets } from "@/lib/home-assets";
import { LOCALES, isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { localizedPath } from "@/lib/i18n/routing";
import { createSeoMetadata } from "@/lib/seo/metadata";
import {
  createFaqPageNode,
  createHomePageNode,
  createJsonLdGraph,
} from "@/lib/seo/schema";
import { getStoreCategories, getStoreProducts } from "@/lib/store";
import type { CategoryList } from "@/types/category";
import type { Product, ProductsResponse } from "@/types/products";

export const revalidate = 300;

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);
  return createSeoMetadata({
    title: `${t("brandName")} | ${locale === "fa" ? BRAND.nameEn : BRAND.nameFa}`,
    description: t("whHeroDescription"),
    path: "/",
    locale,
    alternatesLocales: LOCALES,
    imageAlt: t("brandName"),
  });
}

async function safeProducts(promise: Promise<ProductsResponse>): Promise<Product[] | null> {
  try {
    return (await promise).results;
  } catch {
    return null;
  }
}

async function safeCategories(promise: Promise<CategoryList[]>): Promise<CategoryList[] | null> {
  try {
    return await promise;
  } catch {
    return null;
  }
}

export default async function HomePage({ params }: PageProps) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fa";
  const { t } = getTranslator(locale);
  const href = (path: string) => localizedPath(locale, path);

  const [bestSelling, newArrivals, categories, posts] = await Promise.all([
    safeProducts(
      getStoreProducts({ locale, featured: "true", pageSize: 8, page: "1" }),
    ),
    safeProducts(
      getStoreProducts({
        locale,
        ordering: "-published_at",
        pageSize: 4,
        page: "1",
      }),
    ),
    safeCategories(getStoreCategories({ locale, pageSize: 6 })),
    getBlogPostsSafe(locale, { ordering: "-published_at", pageSize: 3 }),
  ]);

  const assets = resolveHomeAssets();
  const headerCategories = (categories ?? []).slice(0, 6).map((category) => ({
    title: category.title,
    slug: category.slug,
  }));

  const faqEntries = [
    { question: t("whFaqQ1"), answer: t("whFaqA1") },
    { question: t("whFaqQ2"), answer: t("whFaqA2") },
    { question: t("whFaqQ3"), answer: t("whFaqA3") },
    { question: t("whFaqQ4"), answer: t("whFaqA4") },
    { question: t("whFaqQ5"), answer: t("whFaqA5") },
  ];

  return (
    <>
      <JsonLd
        id="home-jsonld"
        data={createJsonLdGraph([
          createHomePageNode(locale),
          createFaqPageNode(locale, faqEntries),
        ])}
      />
      <HomeHeader
        categories={headerCategories}
        logo={assets.logoHeader}
        showWordmark={assets.logoHeaderIsFallback}
      />

      <main id="main-content" className="bg-background text-ink">
        <HomeHero locale={locale} />
        <HomeTrustBar locale={locale} icons={assets.trustIcons} />
        <HomeCategories locale={locale} categories={categories} />

        <HomeProductSection
          locale={locale}
          products={bestSelling}
          title={t("whBestSellingTitle")}
          actionHref={href("/products")}
          actionLabel={t("whBestSellingAction")}
          kind="best"
          showMinOrder
        />

        <HomePromoBanner locale={locale} />

        <HomeProductSection
          locale={locale}
          products={newArrivals}
          title={t("whNewArrivalsTitle")}
          actionHref={href("/products")}
          actionLabel={t("whNewArrivalsAction")}
          kind="new"
          className="border-y border-line-subtle bg-card text-card-foreground"
        />

        <HomeWhyChoose locale={locale} />
        <HomeBlogSection locale={locale} posts={posts} />
        <HomeFaq />
        <HomeNewsletter />
      </main>

      <HomeFooter
        locale={locale}
        logo={assets.logoFooter}
        showWordmark={assets.logoFooterIsFallback}
      />
      <MobileBottomNav />
    </>
  );
}
