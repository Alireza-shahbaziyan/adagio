import type { Metadata } from "next";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import { JsonLd } from "@/components/seo/JsonLd";
import StoreView from "@/components/StoreView";
import { createSeoMetadata } from "@/lib/seo/metadata";
import {
  createBreadcrumbNode,
  createCollectionPageNode,
  createJsonLdGraph,
} from "@/lib/seo/schema";
import { STORE_PATH, productPath } from "@/lib/seo/site";
import {
  getStoreCollections,
  getStoreProducts,
  parsePageParam,
} from "@/lib/store";

type SearchParams = Promise<{
  featured?: string;
  search?: string;
  ordering?: string;
  page?: string;
}>;

export const metadata: Metadata = createSeoMetadata({
  title: "فروشگاه | آداجیو",
  description:
    "همه‌ی محصولات آداجیو را مرور کن و بر اساس کالکشن، محصولات ویژه یا جستجو فیلتر کن.",
  path: STORE_PATH,
});

export default async function StorePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;

  const [collections, products] = await Promise.all([
    getStoreCollections(),
    getStoreProducts(params),
  ]);

  const breadcrumb = createBreadcrumbNode([
    { name: "خانه", path: "/" },
    { name: "فروشگاه", path: STORE_PATH },
  ]);
  const breadcrumbId =
    typeof breadcrumb["@id"] === "string"
      ? breadcrumb["@id"]
      : undefined;
  const storePage = createCollectionPageNode({
    name: "فروشگاه لباس خاص و مینیمال آداجیو",
    description: "موسیقی را به تن کن",
    path: STORE_PATH,
    items: products.results.map((product) => ({
      name: product.title,
      path: productPath(product.slug),
    })),
    breadcrumbId,
  });

  return (
    <div
      dir="rtl"
      lang="fa"
      className="relative min-h-screen bg-light-in-dark
     pb-24 text-white md:pb-0"
    >
      <JsonLd
        id="store-jsonld"
        data={createJsonLdGraph([breadcrumb, storePage])}
      />
      <Navbar variant="default" />
      <StoreView
        eyebrow="آرشیو"
        title="فروشگاه لباس خاص و مینیمال آداجیو"
        description=" موسیقی را به تن کن "
        breadcrumb={[{ label: "خانه", href: "/" }, { label: "فروشگاه" }]}
        collections={collections}
        products={products}
        currentPage={parsePageParam(params.page)}
        queryState={{
          search: params.search,
          ordering: params.ordering,
          featured: params.featured,
          page: params.page,
        }}
      />
      <Footer mobileBottomPad />
      <MobileBottomNav />
    </div>
  );
}
