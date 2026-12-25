"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { useOrder, useCancelOrder, useUpdateOrderAddress, usePaymentGateways, usePayOrder } from "@/lib/checkout";
import useLoading from "@/hooks/useLoading";
import { useAddresses } from "@/lib/addresses";
import { useAppState } from "@/lib/app-state";
import { ApiClientError } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n/client";
import { formatOrderItemOptions } from "@/lib/orders";
import { formatBackendAmount } from "@/lib/price";
import { findSelectedGateway, getSafePaymentRedirectUrl, isOrderExpired } from "@/utils/payment";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import OrderStatusBadge from "@/components/Orders/OrderStatusBadge";
import ShippingStatusBadge from "@/components/Orders/ShippingStatusBadge";
import AddressCard from "@/components/Addresses/AddressCard";
import AddressModal from "@/components/Addresses/AddressModal";
import type { Address } from "@/types/address";

export default function OrderCheckout({ token }: { token: string }) {
  const { locale, t, href, formatDate } = useI18n();
  const { showToast } = useAppState();
  const { data: order, isLoading: orderLoading, isError: orderError } = useOrder(token);
  const { data: addresses, isLoading: addressesLoading } = useAddresses();
  const updateAddress = useUpdateOrderAddress();
  const cancelOrder = useCancelOrder();
  const { data: gateways, isLoading: gatewaysLoading } = usePaymentGateways();
  const payOrder = usePayOrder();
  const { withLoading } = useLoading();

  const [selectedGatewayId, setSelectedGatewayId] = useState<number | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [addressModal, setAddressModal] = useState<{
    mode: "create" | "view" | "edit";
    address?: Address;
  } | null>(null);
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  useEffect(() => {
    if (!gateways || selectedGatewayId === null) return;
    if (!gateways.some((gateway) => gateway.id === selectedGatewayId)) {
      setSelectedGatewayId(null);
    }
  }, [gateways, selectedGatewayId]);

  const isMutating = updateAddress.isPending || cancelOrder.isPending || payOrder.isPending;

  if (orderLoading) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-20 pt-8 md:px-0">
        <Skeleton className="mb-8 h-10 w-52 rounded-lg bg-card" />
        <div className="flex flex-col gap-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-36 w-full rounded-2xl bg-card" />
          ))}
        </div>
      </div>
    );
  }

  if (orderError || !order) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-20 pt-8 text-center md:px-0">
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-14 text-card-foreground">
          <p className="text-lg font-bold">{t("ordersNotFoundTitle")}</p>
          <p className="mt-2 mb-7 text-sm leading-7 text-ink-secondary">{t("ordersNotFoundDesc")}</p>
          <Link href={href("/products")} className="btn-secondary">{t("ordersBackToShop")}</Link>
        </div>
      </div>
    );
  }

  const expired = isOrderExpired(order);

  function handleAddressChange() {
    if (selectedAddressId == null || !order || selectedAddressId === order.address.id) return;
    updateAddress.mutate(
      { token: order.token, address_id: selectedAddressId },
      {
        onSuccess: () => showToast(t("ordersAddressUpdatedToast")),
        onError: (error) => {
          showToast(error instanceof ApiClientError && error.message ? error.message : t("ordersAddressUpdateError"));
        },
      },
    );
  }

  function handleCancel() {
    if (!order) return;
    if (!confirmingCancel) {
      setConfirmingCancel(true);
      return;
    }
    cancelOrder.mutate(order.token, {
      onSuccess: () => {
        showToast(t("ordersCancelSuccess"));
        setConfirmingCancel(false);
      },
      onError: (error) => {
        showToast(error instanceof ApiClientError && error.message ? error.message : t("ordersCancelError"));
        setConfirmingCancel(false);
      },
    });
  }

  function handlePay() {
    if (!order) return;
    if (expired || !order.is_payable) {
      showToast(t("ordersNotPayable"));
      return;
    }
    const gateway = findSelectedGateway(gateways, selectedGatewayId);
    if (!gateway) {
      showToast(t("ordersSelectGatewayToast"));
      return;
    }
    // The payment handoff leaves the page — show the global loader until the
    // redirect happens (or the failure is surfaced).
    void withLoading(async () => {
      try {
        const data = await payOrder.mutateAsync({
          token: order.token,
          gateway_id: gateway.id,
        });
        const redirectUrl = getSafePaymentRedirectUrl(data?.redirect_url);
        if (!redirectUrl) {
          showToast(t("ordersPayInvalidRedirect"));
          return;
        }
        window.location.href = redirectUrl;
      } catch (error) {
        showToast(error instanceof ApiClientError && error.message ? error.message : t("ordersPayError"));
      }
    });
  }

  const subtotal = formatBackendAmount(order.subtotal_amount, locale);
  const shipping = formatBackendAmount(order.shipping_amount, locale);
  const discount = formatBackendAmount(order.discount_amount, locale);
  const total = formatBackendAmount(order.total_amount, locale);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl">
          {t("ordersNumber", { number: order.order_number })}
        </h1>
        <OrderStatusBadge status={order.status} />
        <ShippingStatusBadge status={order.shipping_status} />
      </div>

      <div className="flex flex-col gap-4">
        <section className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-6">
          <h2 className="mb-3 text-sm font-bold">{t("ordersSummaryTitle")}</h2>
          <div className="flex flex-col gap-2 text-sm text-ink-secondary">
            <div className="flex flex-wrap justify-between gap-2">
              <span>{t("ordersCreatedAt")}</span>
              <span>{formatDate(order.created_at)}</span>
            </div>
            {order.paid_at ? (
              <div className="flex flex-wrap justify-between gap-2">
                <span>{t("ordersPaidAt")}</span>
                <span>{formatDate(order.paid_at)}</span>
              </div>
            ) : null}
            {order.tracking_code ? (
              <div className="flex flex-wrap justify-between gap-2">
                <span>{t("ordersTrackingCode")}</span>
                <span dir="ltr">{order.tracking_code}</span>
              </div>
            ) : null}
            {order.shipping_company ? (
              <div className="flex flex-wrap justify-between gap-2">
                <span>{t("ordersShippingCompany")}</span>
                <span>{order.shipping_company}</span>
              </div>
            ) : null}
            {order.expires_at ? (
              <div className="flex flex-wrap justify-between gap-2">
                <span>{t("ordersExpiresAt")}</span>
                <span>{formatDate(order.expires_at)}</span>
              </div>
            ) : null}
          </div>
        </section>

        <section className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold">{t("ordersAddressTitle")}</h2>
            {order.is_payable && !expired ? (
              <button
                type="button"
                onClick={() => setSelectedAddressId(order.address.id)}
                className="text-xs font-medium text-link underline underline-offset-4"
              >
                {t("ordersChangeAddress")}
              </button>
            ) : null}
          </div>
          <div className="text-sm leading-7 text-ink-secondary">
            <p className="font-bold text-card-foreground">{order.address.recipient_name}</p>
            <p dir="ltr" className="text-start">{order.address.phone}</p>
            <p>{order.address.address_line}</p>
            <p dir="ltr" className="text-start">{order.address.postal_code}</p>
          </div>
        </section>

        {selectedAddressId !== null && order.is_payable && !expired ? (
          <section className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-6">
            <h2 className="mb-3 text-sm font-bold">{t("ordersChooseNewAddress")}</h2>
            {addressesLoading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Skeleton className="h-32 w-full rounded-2xl bg-background" />
                <Skeleton className="h-32 w-full rounded-2xl bg-background" />
              </div>
            ) : addresses && addresses.length > 0 ? (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {addresses.map((address) => (
                    <AddressCard
                      key={address.id}
                      address={address}
                      selected={address.id === selectedAddressId}
                      onSelect={() => setSelectedAddressId(address.id)}
                      onOpen={() => setAddressModal({ mode: "view", address })}
                    />
                  ))}
                </div>
                <div className="mt-4 flex gap-3">
                  <Button
                    type="button"
                    onClick={handleAddressChange}
                    disabled={selectedAddressId === order.address.id || updateAddress.isPending}
                    className="flex-1 rounded-full py-5"
                  >
                    {updateAddress.isPending ? t("saving") : t("ordersSaveAddress")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedAddressId(null)}
                    disabled={updateAddress.isPending}
                    className="flex-1 rounded-full py-5"
                  >
                    {t("cancel")}
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-sm text-ink-secondary">{t("ordersNoAddress")}</p>
            )}
          </section>
        ) : null}

        <section className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-6">
          <h2 className="mb-4 text-sm font-bold">{t("ordersItemsTitle")}</h2>
          <div className="flex flex-col gap-4">
            {order.items.map((item) => {
              const options = formatOrderItemOptions(item.options);
              const lineTotal = formatBackendAmount(item.total_price, locale);
              return (
                <div key={item.id} className="flex items-start justify-between gap-4 border-b border-line-subtle pb-4 last:border-0 last:pb-0">
                  <div className="flex min-w-0 items-start gap-3">
                    {item.image ? (
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-line-subtle bg-background">
                        <Image src={item.image} alt={item.title} fill sizes="56px" className="object-cover" />
                      </div>
                    ) : null}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-card-foreground">{item.title}</p>
                      <p className="mt-1 text-xs leading-6 text-ink-secondary">
                        {t("productQuantity")}: {item.quantity}
                        {options ? ` / ${options}` : ""}
                      </p>
                      <p className="text-[11px] text-ink-secondary" dir="ltr">{item.sku}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-sm font-bold text-card-foreground" dir="ltr">
                    {lineTotal ?? t("priceUnavailable")}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-6">
          <h2 className="mb-3 text-sm font-bold">{t("ordersFinancialTitle")}</h2>
          <div className="flex flex-col gap-2 text-sm text-ink-secondary">
            <div className="flex justify-between gap-3">
              <span>{t("ordersSubtotal")}</span>
              <span dir="ltr">{subtotal ?? t("priceUnavailable")}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>{t("ordersShipping")}</span>
              <span dir="ltr">{shipping ?? t("priceUnavailable")}</span>
            </div>
            {order.discount_amount > 0 ? (
              <div className="flex justify-between gap-3">
                <span>{t("ordersDiscount")}</span>
                <span dir="ltr">{discount ? `- ${discount}` : t("priceUnavailable")}</span>
              </div>
            ) : null}
            <div className="flex justify-between gap-3 border-t border-line-subtle pt-2 font-bold text-card-foreground">
              <span>{t("ordersTotal")}</span>
              <span dir="ltr">{total ?? t("priceUnavailable")}</span>
            </div>
          </div>
        </section>

        {order.customer_note ? (
          <section className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-6">
            <h2 className="mb-2 text-sm font-bold">{t("ordersCustomerNote")}</h2>
            <p className="text-sm leading-7 text-ink-secondary">{order.customer_note}</p>
          </section>
        ) : null}

        {order.is_payable && !expired && !order.paid_at ? (
          <section className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-6">
            <h2 className="mb-3 text-sm font-bold">{t("ordersPayTitle")}</h2>
            {gatewaysLoading ? (
              <div className="flex flex-col gap-2">
                <Skeleton className="h-12 w-full rounded-xl bg-background" />
                <Skeleton className="h-12 w-full rounded-xl bg-background" />
              </div>
            ) : gateways && gateways.length > 0 ? (
              <div className="flex flex-col gap-2.5">
                {gateways.map((gateway) => (
                  <label
                    key={gateway.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors ${
                      selectedGatewayId === gateway.id
                        ? "border-action bg-background ring-1 ring-action"
                        : "border-line-subtle hover:border-line"
                    }`}
                  >
                    {gateway.badge ? (
                      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-background">
                        <Image src={gateway.badge} alt={gateway.title} fill className="object-cover" />
                      </span>
                    ) : null}
                    <input
                      type="radio"
                      name="order-gateway"
                      checked={selectedGatewayId === gateway.id}
                      onChange={() => setSelectedGatewayId(gateway.id)}
                      className="h-4 w-4 accent-[var(--action-bg)]"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-card-foreground">{gateway.title}</span>
                      {gateway.description ? (
                        <span className="mt-0.5 block text-xs leading-6 text-ink-secondary">{gateway.description}</span>
                      ) : null}
                    </span>
                  </label>
                ))}
                <Button
                  onClick={handlePay}
                  disabled={selectedGatewayId == null || payOrder.isPending}
                  className="mt-2 w-full rounded-full py-5"
                >
                  {payOrder.isPending ? t("ordersPaying") : t("ordersPayButton")}
                </Button>
              </div>
            ) : (
              <p className="text-sm text-ink-secondary">{t("ordersNoGateway")}</p>
            )}
          </section>
        ) : null}

        {expired ? (
          <div className="feedback-warning rounded-2xl p-5 text-center text-sm">
            <p>{t("ordersExpiredNotice")}</p>
            <Link href={href("/products")} className="mt-3 inline-block font-bold underline underline-offset-4">
              {t("ordersBackToShop")}
            </Link>
          </div>
        ) : null}

        {!expired && order.is_payable ? (
          <div className="flex justify-center">
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={isMutating}
              className="rounded-full px-8 py-5"
            >
              {cancelOrder.isPending
                ? t("ordersCancelling")
                : confirmingCancel
                  ? t("ordersCancelConfirm")
                  : t("ordersCancel")}
            </Button>
          </div>
        ) : null}

        {confirmingCancel && !cancelOrder.isPending ? (
          <div className="flex justify-center">
            <Button
              variant="ghost"
              onClick={() => setConfirmingCancel(false)}
              disabled={isMutating}
              className="text-sm text-ink-secondary"
            >
              {t("cancel")}
            </Button>
          </div>
        ) : null}
      </div>

      <AddressModal
        open={addressModal !== null}
        mode={addressModal?.mode ?? "create"}
        address={addressModal?.address}
        onOpenChange={(open) => !open && setAddressModal(null)}
        onModeChange={(mode) => setAddressModal((current) => (current ? { ...current, mode } : current))}
      />
    </div>
  );
}
