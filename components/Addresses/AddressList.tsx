"use client";

import { Plus } from "lucide-react";

import AddressCard from "@/components/Addresses/AddressCard";
import { useI18n } from "@/lib/i18n/client";
import type { Address } from "@/types/address";

export default function AddressList({
  addresses,
  selectedId,
  onSelect,
  onCardClick,
  onAddClick,
}: {
  addresses: Address[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onCardClick: (address: Address) => void;
  onAddClick: () => void;
}) {
  const { t } = useI18n();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {addresses.map((address) => (
        <AddressCard
          key={address.id}
          address={address}
          selected={address.id === selectedId}
          onSelect={() => onSelect(address.id)}
          onOpen={() => onCardClick(address)}
        />
      ))}

      <button
        type="button"
        onClick={onAddClick}
        className="flex min-h-[132px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-card/60 p-5 text-sm font-medium text-ink-secondary transition-colors hover:border-action hover:text-ink"
      >
        <Plus size={20} aria-hidden="true" />
        {t("addressAdd")}
      </button>
    </div>
  );
}
