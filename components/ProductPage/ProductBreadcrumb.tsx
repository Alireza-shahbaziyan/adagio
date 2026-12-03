import Link from "next/link";

import type { Category } from "@/types/category";
import type { Collection } from "@/types/singleProduct";
import { categoryPath, collectionPath } from "@/lib/seo/site";

export default function ProductBreadcrumb({
  collections,
  category,
  productTitle,
}: {
  collections: Collection[];
  category?: Category | null;
  productTitle: string;
}) {
  const primaryCollection = collections?.[0];
  const categoryHref = category?.slug
    ? categoryPath(category.slug)
    : primaryCollection?.slug
      ? collectionPath(primaryCollection.slug)
      : null;
  const categoryLabel = category?.title ?? primaryCollection?.title;

  return (
    <div className="mb-10 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground md:mb-14">
      <Link href="/" className="text-muted-foreground">
        خانه
      </Link>
      <span>/</span>
      <Link href="/store" className="text-muted-foreground">
        فروشگاه
      </Link>
      {categoryHref && categoryLabel ? (
        <>
          <span>/</span>
          <Link href={categoryHref} className="text-muted-foreground">
            {categoryLabel}
          </Link>
        </>
      ) : null}
      <span>/</span>
      <span className="text-foreground">{productTitle}</span>
    </div>
  );
}
