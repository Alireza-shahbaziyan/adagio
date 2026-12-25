"use client";

import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n/client";
import { formatBackendAmount } from "@/lib/price";

function CartSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[0, 1].map((row) => (
        <Skeleton key={row} className="h-20 w-full rounded-xl bg-background" />
      ))}
    </div>
  );
}

/**
 * Dashboard view of the current cart. Reads the same `useCart` query cache as
 * the full cart page — no separate cart state — so quantities and contents
 * stay synchronized everywhere.
 */
export default function CartSection() {
  const { t, href, locale, formatNumber } = useI18n();
  const { data: cart, isLoading, isError, refetch } = useCart();

  const items = cart?.items ?? [];
  const total = formatBackendAmount(cart?.total_price, locale);

  return (
    <section aria-labelledby="profile-cart-title" className="mt-8">
      <div className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="profile-cart-title" className="text-lg font-bold">
              {t("profileCartTitle")}
            </h2>
            {!isLoading && !isError && items.length > 0 ? (
              <span className="text-xs text-ink-secondary">
                {t("profileCartItemsCount", {
                  count: formatNumber(items.length),
                })}
              </span>
            ) : null}
          </div>
          <Link href={href("/cart")} className="btn-secondary h-10 px-5 text-xs">
            {t("profileCartGoToCart")}
          </Link>
        </div>

        {isLoading ? (
          <CartSkeleton />
        ) : isError ? (
          <div className="rounded-xl border border-line-subtle px-5 py-8 text-center">
            <p className="text-sm font-bold">{t("cartLoadErrorTitle")}</p>
            <p className="mt-2 mb-5 text-xs leading-6 text-ink-secondary">
              {t("cartLoadErrorDesc")}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="rounded-full px-6"
            >
              {t("retry")}
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-line-subtle px-5 py-8 text-center">
            <p className="text-sm font-bold">{t("cartEmptyTitle")}</p>
            <p className="mt-2 mb-5 text-xs leading-6 text-ink-secondary">
              {t("cartEmptyDesc")}
            </p>
            <Link href={href("/products")} className="btn-secondary h-10 px-5 text-xs">
              {t("cartGoShop")}
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex flex-col gap-3">
              {items.map((item) => {
                const unitPrice = formatBackendAmount(item.price, locale);
                const lineSubtotal = formatBackendAmount(
                  item.price !== null ? item.price * item.quantity : null,
                  locale,
                );
                return (
                  <li
                    key={item.sku}
                    className="flex items-start justify-between gap-4 rounded-xl border border-line-subtle p-3.5"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-line-subtle bg-background">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.product_title}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={href(`/products/${item.slug}`)}
                          className="block truncate text-sm font-bold text-card-foreground hover:text-link hover:underline"
                        >
                          {item.product_title}
                        </Link>
                        {item.size ? (
                          <p className="mt-0.5 text-xs text-ink-secondary">
                            {t("cartOptionLabel", { value: item.size })}
                          </p>
                        ) : null}
                        <p className="mt-1 text-xs text-ink-secondary">
                          {t("cartItemQuantity")}: {formatNumber(item.quantity)} ·{" "}
                          {t("cartUnitPrice")}: {unitPrice ?? t("priceUnavailable")}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-end">
                      <p className="text-xs text-ink-secondary">{t("cartItemSubtotal")}</p>
                      <p className="mt-0.5 text-sm font-bold" dir="ltr">
                        {lineSubtotal ?? t("priceUnavailable")}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 flex items-center justify-between border-t border-line pt-5">
              <span className="text-sm font-bold">{t("cartTotal")}</span>
              <span className="text-lg font-bold" dir="ltr">
                {total ?? t("priceUnavailable")}
              </span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
