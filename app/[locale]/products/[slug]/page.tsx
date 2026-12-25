import type { Metadata } from "next";
import { notFound } from "next/navigation";

import ProductDetail from "@/components/ProductPage/ProductDetail";
import { JsonLd } from "@/components/seo/JsonLd";
import { LOCALES, isLocale, type Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { createNoIndexMetadata, createSeoMetadata } from "@/lib/seo/metadata";
import { createJsonLdGraph, createProductPageNodes } from "@/lib/seo/schema";
import { normalizeCanonicalPath, productPath } from "@/lib/seo/site";
import { getProductBySlug, getRecommendedProducts } from "@/lib/store";

export const revalidate = 300;

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

async function resolveLocale(params: Props["params"]): Promise<Locale> {
  const { locale } = await params;
  return isLocale(locale) ? locale : "fa";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const { t } = getTranslator(locale);
  const product = await getProductBySlug(slug, { locale });

  if (!product) {
    return createNoIndexMetadata(t("productNotFoundTitle"), t("productNotFoundDesc"));
  }

  const meta = product.meta_tag;
  const isIndexable = product.status === "active" && meta?.is_indexable !== false;
  const description =
    meta?.description || product.short_description || product.description || product.title;
  const twitterCard =
    meta?.twitter_card === "summary" || meta?.twitter_card === "summary_large_image"
      ? meta.twitter_card
      : undefined;

  return createSeoMetadata({
    title: meta?.title || `${product.title} | ${t("brandName")}`,
    description,
    path: productPath(product.slug),
    canonicalPath: normalizeCanonicalPath(meta?.canonical_url, productPath(product.slug)),
    locale,
    alternatesLocales: LOCALES,
    image: meta?.og_image || product.images?.[0]?.image,
    imageAlt: product.title,
    twitterCard,
    robots: { index: isIndexable, follow: true },
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const product = await getProductBySlug(slug, { locale, fresh: true });

  if (!product) notFound();

  // Recommendations follow the selected language via the documented `lang`
  // parameter (see getRecommendedProducts).
  const recommended = await getRecommendedProducts({
    locale,
    slug,
    categorySlug: product.category?.slug,
  });

  return (
    <>
      <JsonLd
        id="product-jsonld"
        data={createJsonLdGraph(createProductPageNodes(product, locale))}
      />
      <ProductDetail product={product} recommended={recommended} />
    </>
  );
}
