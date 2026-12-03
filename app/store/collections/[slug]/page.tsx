import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileNavBottom/MobileBottomNav";
import Navbar from "@/components/Navbar/Navbar";
import ProductCard from "@/components/ProductCard/ProductCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { createNoIndexMetadata, createSeoMetadata } from "@/lib/seo/metadata";
import {
  createBreadcrumbNode,
  createCollectionPageNode,
  createJsonLdGraph,
} from "@/lib/seo/schema";
import {
  COLLECTIONS_PATH,
  collectionPath,
  productPath,
} from "@/lib/seo/site";
import {
  getCollectionBySlug,
  getStoreCollections,
  getStoreProducts,
} from "@/lib/store";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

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
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    return createNoIndexMetadata(
      "کالکشن پیدا نشد | آداجیو",
      "این کالکشن در فروشگاه آداجیو وجود ندارد.",
    );
  }

  const title = `کالکشن ${collection.title} | آداجیو`;
  const description =
    collection.short_description ||
    collection.description ||
    `خرید محصولات کالکشن ${collection.title} از فروشگاه آداجیو.`;

  return createSeoMetadata({
    title,
    description,
    path: collectionPath(collection.slug),
    image: collection.image,
    imageAlt: collection.title,
    robots: {
      index: collection.is_active,
      follow: true,
    },
  });
}

export async function generateStaticParams() {
  const collections = await getStoreCollections();

  return collections.map((item) => ({
    slug: item.slug,
  }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [collection, products] = await Promise.all([
    getCollectionBySlug(slug),
    getStoreProducts({
      collectionSlug: slug,
      page: "1",
      pageSize: 6,
    }).catch(() => null),
  ]);

  if (!collection) notFound();

  const productItems = (products?.results ?? []).map((product) => ({
    name: product.title,
    path: productPath(product.slug),
  }));
  const breadcrumb = createBreadcrumbNode([
    { name: "خانه", path: "/" },
    { name: "کالکشن‌ها", path: COLLECTIONS_PATH },
    { name: collection.title, path: collectionPath(collection.slug) },
  ]);
  const breadcrumbId =
    typeof breadcrumb["@id"] === "string"
      ? breadcrumb["@id"]
      : undefined;
  const collectionPage = createCollectionPageNode({
    name: collection.title,
    description: collection.short_description || collection.description,
    path: collectionPath(collection.slug),
    items: productItems,
    breadcrumbId,
  });

  return (
    <main className="relative overflow-hidden bg-light-in-dark text-white">
      <JsonLd
        id="collection-jsonld"
        data={createJsonLdGraph([breadcrumb, collectionPage])}
      />
      <Navbar variant="default" />
      {/* background */}
      <div
        className="absolute left-1/2 top-0 h-125 w-175 -translate-x-1/2
       rounded-full bg-white/5 blur-lg"
      />

      <div className="relative mx-auto max-w-7xl px-6 py-8">
        {/* Breadcrumb */}

        <div className="mb-10 text-sm text-neutral-500">
          <Link href="/" className="transition hover:text-white">
            خانه
          </Link>

          <span className="mx-2">/</span>

          <Link
            href={COLLECTIONS_PATH}
            className="transition hover:text-white"
          >
            کالکشن ها
          </Link>

          <span className="mx-2">/</span>

          <span className="text-neutral-300">{collection.title}</span>
        </div>

        {/* Hero */}
        <section className="max-w-4xl">
          <p className="mb-4 text-end uppercase tracking-[0.45em] text-neutral-500">
            Collection
          </p>

          <h1 className="text-4xl font-semibold leading-14 tracking-tight md:text-7xl">
            {collection.title}
          </h1>

          {collection.short_description && (
            <p className="mt-8 max-w-2xl leading-8 text-neutral-300">
              {collection.short_description}
            </p>
          )}
        </section>

        {/* Hero image */}
        {collection.image && (
          <section className="mt-12 md:mt-16">
            <div className="relative aspect-21/9 w-full overflow-hidden rounded-3xl border border-white/10">
              <Image
                src={collection.image}
                alt={collection.title}
                fill
                sizes="(max-width: 1280px) 100vw, 1280px"
                priority
                className="object-cover object-center"
              />
            </div>
          </section>
        )}

        {/* Description */}

        {collection.description && (
          <section className="mt-24 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <h2 className="text-end text-sm uppercase tracking-[0.4em] text-neutral-500">
                About
              </h2>
            </div>

            <div className="lg:col-span-9">
              <div className="rounded-3xl border border-white/10 bg-white/3 p-8 backdrop-blur-sm">
                <p className="whitespace-pre-line leading-9 text-neutral-300">
                  {collection.description}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Children */}

        {collection.children.length > 0 && (
          <section className="mt-24">
            <h2 className="mb-8 text-2xl font-semibold">Categories</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {collection.children.map((child) => (
                <Link
                  key={child.id}
                  href={`/collections/${child.slug}`}
                  className="group overflow-hidden rounded-3xl border border-white/10 bg-white/3 transition-all
                                 duration-300 hover:border-white/30 hover:bg-white/6"
                >
                  {child.image ? (
                    <div className="relative h-40 w-full overflow-hidden">
                      <Image
                        src={child.image}
                        alt={child.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="h-40 w-full bg-white/3" />
                  )}

                  <div className="p-8">
                    <h3
                      className="text-xl font-medium transition
                                       group-hover:text-white"
                    >
                      {child.title}
                    </h3>

                    <p
                      className="mt-4 line-clamp-3 text-sm   
                                      leading-7 text-neutral-400"
                    >
                      {child.short_description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Products */}
        {products && products.results.length > 0 && (
          <section className="mt-24">
            <h2 className="mb-8 text-2xl font-semibold">محصولات</h2>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.results.map((product, i) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={i === 0}
                />
              ))}
            </div>
          </section>
        )}
      </div>
      <Footer />
      <MobileBottomNav />
    </main>
  );
}
