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
  CATEGORIES_PATH,
  categoryPath,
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
  title: "دسته‌بندی پوشاک و محصولات هنری آداجیو",
  description:
    "دسته‌بندی پوشاک و محصولات هنری آداجیو | Adagio",
  path: CATEGORIES_PATH,
});

export default async function CategoriesPage({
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

  const res = await fetch(`${backend}/api/categories/?${query.toString()}`, {
    next: {
      revalidate: 300,
      tags: ["categories"],
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch categories");
  }

  const categoriesResponse: CollectionResponse = await res.json();
  // const pageSize = Number(page_size) || 20;
  // const currentPage = Number(page) || 1;

  const breadcrumb = createBreadcrumbNode([
    { name: "خانه", path: "/" },
    { name: "دسته‌بندی‌ها", path: CATEGORIES_PATH },
  ]);
  const breadcrumbId =
    typeof breadcrumb["@id"] === "string"
      ? breadcrumb["@id"]
      : undefined;
  const categoriesPage = createCollectionPageNode({
    name: "دسته‌بندی پوشاک و محصولات هنری آداجیو",
    description:
      "جدیدترین پوشاک و محصولات هنری با طراحی خاص و کیفیت بالا در فروشگاه آداجیو.",
    path: CATEGORIES_PATH,
    items: categoriesResponse.results.map((category) => ({
      name: category.title,
      path: categoryPath(category.slug),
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
        id="categories-jsonld"
        data={createJsonLdGraph([breadcrumb, categoriesPage])}
      />
      <Navbar variant="default" />
      <CollectionsShowcase
        typeCard="categories"
        h1="دسته‌بندی پوشاک و محصولات هنری آداجیو"
        collections={categoriesResponse.results}
        // totalCount={categoriesResponse.count}
        // startIndex={(currentPage - 1) * pageSize}
        search={search}
      />
      <Footer mobileBottomPad />
      <MobileBottomNav />
    </div>
  );
}
