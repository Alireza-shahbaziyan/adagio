import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import CollectionsShowcase from "@/components/Collection/CollectionsShowcase";
import { JsonLd } from "@/components/seo/JsonLd";
import { createSeoMetadata } from "@/lib/seo/metadata";
import {
  createBreadcrumbNode,
  createCollectionPageNode,
  createJsonLdGraph,
} from "@/lib/seo/schema";
import {
  COLLECTIONS_PATH,
  collectionPath,
} from "@/lib/seo/site";
import { CollectionResponse } from "@/types/collections";
import { backend } from "@/utils/getURL";
import { Metadata } from "next";

export const revalidate = 300;

type SearchParams = Promise<{
  page?: string;
  page_size?: string;
  search?: string;
  ordering?: string;
}>;

export const metadata: Metadata = createSeoMetadata({
  title: "کالکشن‌های خاص هنری آداجیو",
  description:
    "جدیدترین کالکشن‌ها با طراحی خاص و کیفیت بالا در فروشگاه آداجیو | Adagio",
  path: COLLECTIONS_PATH,
});

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { page, page_size, search, ordering } = await searchParams;

  const query = new URLSearchParams({
    ordering: ordering || "slug",
    page: page || "1",
    page_size: page_size || "20",
  });
  if (search) query.set("search", search);

  const res = await fetch(`${backend}/api/collections/?${query.toString()}`, {
    next: {
      revalidate: 300,
      tags: ["collections"],
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch collections");
  }

  const collectionResponse: CollectionResponse = await res.json();
  // const pageSize = Number(page_size) || 20;
  // const currentPage = Number(page) || 1;

  const breadcrumb = createBreadcrumbNode([
    { name: "خانه", path: "/" },
    { name: "کالکشن‌ها", path: COLLECTIONS_PATH },
  ]);
  const breadcrumbId =
    typeof breadcrumb["@id"] === "string"
      ? breadcrumb["@id"]
      : undefined;
  const collectionsPage = createCollectionPageNode({
    name: "کالکشن‌های خاص هنری آداجیو",
    description:
      "جدیدترین کالکشن‌ها با طراحی خاص و کیفیت بالا در فروشگاه آداجیو.",
    path: COLLECTIONS_PATH,
    items: collectionResponse.results.map((collection) => ({
      name: collection.title,
      path: collectionPath(collection.slug),
    })),
    breadcrumbId,
  });

  return (
    <div
      dir="rtl"
      lang="fa"
      className="relative min-h-screen bg-primary-foreground pb-24 text-white md:pb-0"
    >
      <JsonLd
        id="collections-jsonld"
        data={createJsonLdGraph([breadcrumb, collectionsPage])}
      />
      <Navbar variant="default" />
      <CollectionsShowcase
        h1="کالکشن‌های خاص هنری آداجیو"
        collections={collectionResponse.results}
        // totalCount={collectionResponse.count}
        // startIndex={(currentPage - 1) * pageSize}
        search={search}
      />
      <Footer mobileBottomPad />
      <MobileBottomNav />
    </div>
  );
}
