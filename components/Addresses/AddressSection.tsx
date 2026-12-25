"use client";

import { useEffect } from "react";
import Link from "next/link";

import { useMembership } from "@/hooks/useMembership";
import { useAddresses } from "@/lib/addresses";
import { useI18n } from "@/lib/i18n/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import AddressList from "@/components/Addresses/AddressList";
import type { Address } from "@/types/address";
import { findDefault } from "@/utils/findDefault";

export default function AddressSection({
  selectedId,
  onSelectAddress,
  onCardClick,
  onAddClick,
  id,
  loginHref,
}: {
  selectedId: number | null;
  onSelectAddress: (id: number) => void;
  onCardClick: (address: Address) => void;
  onAddClick: () => void;
  id?: string;
  loginHref?: string;
}) {
  const { t, href } = useI18n();
  const { isMember, isLoading: memberLoading } = useMembership();
  const {
    data: addresses,
    isLoading: addressesLoading,
    isError: addressesError,
    refetch: refetchAddresses,
  } = useAddresses();
  const defaultAddress = addresses ? findDefault(addresses) : null;

  useEffect(() => {
    if (defaultAddress && selectedId === null) onSelectAddress(defaultAddress.id);
  }, [defaultAddress, selectedId, onSelectAddress]);

  const resolvedLoginHref =
    loginHref ?? href(`/login?next=${encodeURIComponent(href("/cart"))}`);

  if (memberLoading || (isMember && addressesLoading)) {
    return (
      <div id={id} className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Skeleton className="h-32 w-full rounded-2xl bg-card" />
        <Skeleton className="h-32 w-full rounded-2xl bg-card" />
      </div>
    );
  }

  if (!isMember) {
    return (
      <div id={id} className="mb-8 rounded-2xl border border-line-subtle bg-card px-6 py-10 text-center text-card-foreground">
        <p className="mb-2 text-[15px] font-bold">{t("addressLoginTitle")}</p>
        <p className="mb-6 text-sm leading-7 text-ink-secondary">{t("addressLoginDesc")}</p>
        <Link href={resolvedLoginHref} className="btn-secondary">{t("addressLoginCta")}</Link>
      </div>
    );
  }

  if (addressesError) {
    return (
      <div id={id} className="mb-8 rounded-2xl border border-line-subtle bg-card px-6 py-10 text-center text-card-foreground">
        <p className="mb-2 text-[15px] font-bold">{t("addressLoadErrorTitle")}</p>
        <p className="mb-6 text-sm leading-7 text-ink-secondary">{t("addressLoadErrorDesc")}</p>
        <Button type="button" onClick={() => refetchAddresses()} className="h-10 rounded-full px-6 text-sm">
          {t("retry")}
        </Button>
      </div>
    );
  }

  return (
    <div id={id} className="mb-8">
      <AddressList
        addresses={addresses ?? []}
        selectedId={selectedId}
        onSelect={onSelectAddress}
        onCardClick={onCardClick}
        onAddClick={onAddClick}
      />
    </div>
  );
}
