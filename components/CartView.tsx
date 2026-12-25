"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

import { useCart, useRemoveCartItem, useUpdateCartItem } from "@/lib/cart";
import { useI18n } from "@/lib/i18n/client";
import { formatBackendAmount } from "@/lib/price";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMembership } from "@/hooks/useMembership";
import { useAddresses } from "@/lib/addresses";
import AddressSection from "@/components/Addresses/AddressSection";
import AddressModal from "@/components/Addresses/AddressModal";
import type { Address } from "@/types/address";
import CreateOrderModal from "./Orders/CreateOrderModal";

type AddressNotice = "select" | "error";

export default function CartView() {
  const router = useRouter();
  const { locale, t, href, direction } = useI18n();
  const { data: cart, isLoading, isError, refetch } = useCart();
  const { isMember, isLoading: memberLoading } = useMembership();
  const {
    data: addresses,
    isLoading: addressesLoading,
    isError: addressesError,
    refetch: refetchAddresses,
  } = useAddresses();

  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  const [ordersOpen, setOrdersOpen] = useState(false);
  const [addressNotice, setAddressNotice] = useState<AddressNotice | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [addressModal, setAddressModal] = useState<{
    mode: "create" | "view" | "edit";
    address?: Address;
  } | null>(null);

  const loginHref = href(`/login?next=${encodeURIComponent(href("/cart"))}`);
  const addressesPending = memberLoading || (isMember && addressesLoading);

  function handleContinuePurchase() {
    if (memberLoading) return;

    if (!isMember) {
      router.push(loginHref);
      return;
    }

    if (addressesLoading) return;

    if (addressesError) {
      setAddressNotice("error");
      return;
    }

    const addressList = addresses ?? [];
    if (addressList.length === 0) {
      setAddressModal({ mode: "create" });
      return;
    }

    const hasSelectedAddress =
      selectedAddressId !== null && addressList.some((address) => address.id === selectedAddressId);
    if (!hasSelectedAddress) {
      setAddressNotice("select");
      return;
    }
    setOrdersOpen(true);
  }

  function focusAddressSection() {
    setAddressNotice(null);
    requestAnimationFrame(() => {
      const section = document.getElementById("shipping-address");
      section?.scrollIntoView({ behavior: "smooth", block: "start" });
      section
        ?.querySelector<HTMLInputElement>('input[name="shipping-address"]')
        ?.focus({ preventScroll: true });
    });
  }

  function handleAddressSaved(address: Address) {
    setSelectedAddressId(address.id);
  }

  function handleOrderSuccess(orderToken: string) {
    router.push(href(`/orders/${orderToken}`));
  }

  function handleQtyChange(sku: string, nextQty: number) {
    if (nextQty < 1) {
      removeItem.mutate(sku);
      return;
    }
    updateItem.mutate({ sku, quantity: nextQty });
  }

  if (isLoading) {
    return (
      <div className="page-container max-w-4xl pb-20 pt-8">
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-24 w-full rounded-2xl bg-card" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="page-container max-w-3xl pb-20 pt-10 text-center">
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-14 text-card-foreground">
          <h2 className="text-xl font-bold">{t("cartLoadErrorTitle")}</h2>
          <p className="mt-2 mb-7 text-sm leading-7 text-ink-secondary">{t("cartLoadErrorDesc")}</p>
          <Button onClick={() => refetch()}>{t("retry")}</Button>
        </div>
      </div>
    );
  }

  const items = cart?.items ?? [];
  if (items.length === 0) {
    return (
      <div className="page-container max-w-3xl pb-20 pt-8">
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-16 text-center text-card-foreground">
          <p className="text-lg font-bold">{t("cartEmptyTitle")}</p>
          <p className="mt-2 mb-7 text-sm leading-7 text-ink-secondary">{t("cartEmptyDesc")}</p>
          <Link href={href("/products")} className="btn-primary">{t("cartGoShop")}</Link>
        </div>
      </div>
    );
  }

  const mutating = updateItem.isPending || removeItem.isPending;
  const total = formatBackendAmount(cart?.total_price, locale);

  return (
    <div className="page-container max-w-4xl pb-20 pt-4 md:pt-8">
      <h2 className="mb-4 text-lg font-bold text-ink">{t("cartShippingAddressTitle")}</h2>
      <AddressSection
        id="shipping-address"
        loginHref={loginHref}
        selectedId={selectedAddressId}
        onSelectAddress={setSelectedAddressId}
        onCardClick={(address) => setAddressModal({ mode: "view", address })}
        onAddClick={() => setAddressModal({ mode: "create" })}
      />

      <h2 className="mb-4 text-lg font-bold text-ink">{t("cartItemsTitle")}</h2>
      <div className="flex flex-col gap-4">
        {items.map((item) => {
          const unitPrice = formatBackendAmount(item.price, locale);
          return (
            <div
              key={item.sku}
              className="flex flex-wrap items-center gap-4 rounded-2xl border border-line-subtle bg-card p-4 text-card-foreground md:p-5"
            >
              <div className="min-w-40 flex-1">
                <Link href={href(`/products/${item.slug}`)} className="mb-1 block text-[15px] font-bold text-card-foreground hover:text-link hover:underline">
                  {item.product_title}
                </Link>
                {item.size ? (
                  <p className="text-xs text-ink-secondary">{t("cartOptionLabel", { value: item.size })}</p>
                ) : null}
                <p className="mt-1 text-xs text-ink-secondary">
                  {t("cartUnitPrice")}: {unitPrice ?? t("priceUnavailable")}
                </p>
              </div>

              <div className="flex items-center overflow-hidden rounded-full border border-line bg-background text-ink">
                <button
                  type="button"
                  disabled={mutating}
                  onClick={() => handleQtyChange(item.sku, item.quantity - 1)}
                  aria-label={t("cartQuantityDecrease")}
                  className="flex h-10 w-10 items-center justify-center text-lg disabled:opacity-40"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                <button
                  type="button"
                  disabled={mutating}
                  onClick={() => handleQtyChange(item.sku, item.quantity + 1)}
                  aria-label={t("cartQuantityIncrease")}
                  className="flex h-10 w-10 items-center justify-center text-lg disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <Button
                variant="ghost"
                size="icon-sm"
                disabled={mutating}
                aria-label={t("cartRemoveItem")}
                onClick={() => removeItem.mutate(item.sku)}
              >
                <Trash2 size={17} aria-hidden="true" />
              </Button>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
        <span className="text-base font-bold text-ink">{t("cartTotal")}</span>
        <span className="text-xl font-bold text-ink">{total ?? t("priceUnavailable")}</span>
      </div>

      <p className="mt-4 text-xs leading-6 text-ink-secondary">{t("domesticNotice")}</p>

      <Button
        onClick={handleContinuePurchase}
        disabled={addressesPending}
        className="mt-6 w-full rounded-full py-6 text-[15px] font-bold"
      >
        {t("cartContinue")}
      </Button>

      <Dialog open={addressNotice !== null} onOpenChange={(open) => !open && setAddressNotice(null)}>
        <DialogContent dir={direction} closeLabel={t("close")} className="sm:max-w-md">
          <DialogHeader className="space-y-2 text-start">
            <DialogTitle className="text-lg font-bold">
              {addressNotice === "error" ? t("cartAddressesErrorTitle") : t("cartSelectAddressTitle")}
            </DialogTitle>
            <DialogDescription className="text-sm leading-7">
              {addressNotice === "error" ? t("cartAddressesErrorDesc") : t("cartSelectAddressDesc")}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row">
            {addressNotice === "error" ? (
              <Button
                type="button"
                onClick={() => {
                  setAddressNotice(null);
                  refetchAddresses();
                }}
                className="h-11 flex-1 rounded-full text-sm font-bold"
              >
                {t("retry")}
              </Button>
            ) : (
              <Button type="button" onClick={focusAddressSection} className="h-11 flex-1 rounded-full text-sm font-bold">
                {t("cartSelectAddressCta")}
              </Button>
            )}
            <Button type="button" variant="outline" onClick={() => setAddressNotice(null)} className="h-11 flex-1 rounded-full text-sm">
              {t("close")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AddressModal
        open={addressModal !== null}
        mode={addressModal?.mode ?? "create"}
        address={addressModal?.address}
        onSaved={handleAddressSaved}
        onOpenChange={(open) => !open && setAddressModal(null)}
        onModeChange={(mode) => setAddressModal((current) => (current ? { ...current, mode } : current))}
      />
      <CreateOrderModal
        addressId={selectedAddressId ?? 0}
        open={ordersOpen}
        setOpen={setOrdersOpen}
        onSuccess={handleOrderSuccess}
      />
    </div>
  );
}
