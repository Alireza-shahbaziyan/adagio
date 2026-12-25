import { Package } from "@phosphor-icons/react/dist/ssr";

import type { Locale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/products";
import HomeProductCard from "./HomeProductCard";
import HomeSectionHeading, { HomeStateCard } from "./HomeSectionHeading";

export default function HomeProductSection({
  locale,
  products,
  title,
  actionHref,
  actionLabel,
  kind,
  showMinOrder = false,
  className,
}: {
  locale: Locale;
  products: Product[] | null;
  title: string;
  actionHref: string;
  actionLabel: string;
  kind: "best" | "new";
  showMinOrder?: boolean;
  className?: string;
}) {
  const { t } = getTranslator(locale);
  const emptyDescription =
    kind === "best" ? t("featuredEmptyDesc") : t("latestEmptyDesc");

  return (
    <section className={cn("py-16 md:py-24", className)}>
      <div className="page-container">
        <HomeSectionHeading
          title={title}
          actionHref={actionHref}
          actionLabel={actionLabel}
          note={
            showMinOrder ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-line-subtle bg-card px-3.5 py-1.5 text-xs font-semibold text-card-foreground">
                <Package size={15} weight="bold" aria-hidden="true" className="text-accent" />
                {t("whProductMinOrder")}
              </span>
            ) : undefined
          }
        />

        {products === null ? (
          <HomeStateCard
            title={t("productsUnavailableTitle")}
            description={t("productsUnavailableDesc")}
          />
        ) : products.length === 0 ? (
          <HomeStateCard title={t("productsEmptyTitle")} description={emptyDescription} />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:gap-6">
            {(kind === "best" ? products.slice(0, 8) : products.slice(0, 4)).map(
              (product, index) => (
                <HomeProductCard
                  key={product.id}
                  product={product}
                  priority={kind === "best" && index === 0}
                />
              ),
            )}
          </div>
        )}
      </div>
    </section>
  );
}
