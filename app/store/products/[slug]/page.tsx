import { notFound } from "next/navigation";
import type { Metadata } from "next";

import ProductDetail from "@/components/ProductPage/ProductDetail";
import { JsonLd } from "@/components/seo/JsonLd";
import { createSeoMetadata, createNoIndexMetadata } from "@/lib/seo/metadata";
import {
  createJsonLdGraph,
  createProductPageNodes,
} from "@/lib/seo/schema";
import { productPath } from "@/lib/seo/site";
import { getProductBySlug } from "@/lib/store";
import type {
  Product as ProductSummary,
  ProductsResponse,
} from "@/types/products";

export const revalidate = 300;

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return createNoIndexMetadata(
      "محصول پیدا نشد | آداجیو",
      "این محصول در فروشگاه آداجیو وجود ندارد.",
    );
  }

  const meta = product.meta_tag;
  const isIndexable =
    product.status === "active" && meta?.is_indexable !== false;
  const description =
    meta?.description ||
    product.short_description ||
    product.description ||
    product.title;
  const twitterCard =
    meta?.twitter_card === "summary" ||
    meta?.twitter_card === "summary_large_image" ||
    meta?.twitter_card === "player" ||
    meta?.twitter_card === "app"
      ? meta.twitter_card
      : undefined;

  return createSeoMetadata({
    title: meta?.title || `${product.title} | آداجیو`,
    description,
    path: productPath(product.slug),
    image: meta?.og_image || product.images?.[0]?.image,
    imageAlt: product.title,
    twitterCard,
    robots: {
      index: isIndexable,
      follow: true,
    },
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug, { fresh: true });

  if (!product) notFound();

  let recommended: ProductSummary[] = [];
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;
  const collectionSlug = product.collections?.[0]?.slug;

  try {
    const query = collectionSlug
      ? `collections=${encodeURIComponent(collectionSlug)}&page=1&page_size=4`
      : "page=1&page_size=4";
    const list = await fetch(`${baseUrl}/api/products/?${query}`, {
      next: {
        revalidate: 300,
        tags: [
          "products",
          ...(collectionSlug
            ? [`collection:${collectionSlug}`]
            : []),
        ],
      },
    });

    if (list.ok) {
      const data = (await list.json()) as ProductsResponse;
      recommended = (data.results ?? [])
        .filter((item) => item.slug !== slug)
        .slice(0, 3);
    }
  } catch {
    recommended = [];
  }

  return (
    <>
      <JsonLd
        id="product-jsonld"
        data={createJsonLdGraph(createProductPageNodes(product))}
      />
      <ProductDetail product={product} recommended={recommended} />
    </>
  );
}
