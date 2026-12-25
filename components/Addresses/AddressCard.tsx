"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";
import type { Address } from "@/types/address";

export default function AddressCard({
  address,
  selected,
  onSelect,
  onOpen,
}: {
  address: Address;
  selected: boolean;
  onSelect: () => void;
  onOpen: () => void;
}) {
  const { t } = useI18n();

  return (
    <div
      className={`flex flex-col gap-3 rounded-2xl border p-5 transition-colors ${
        selected
          ? "border-line bg-card ring-2 ring-action/30"
          : "border-line-subtle bg-card hover:border-line"
      }`}
    >
      <div className="flex items-start justify-between gap-3" onClick={onSelect}>
        <label className="flex items-center gap-2" onClick={(event) => event.stopPropagation()}>
          <input
            type="radio"
            name="shipping-address"
            checked={selected}
            onChange={onSelect}
            className="h-4 w-4 accent-[var(--action-bg)]"
          />
          <span className="text-[15px] font-bold text-card-foreground">{address.title}</span>
        </label>
        {address.is_default ? <Badge variant="secondary">{t("addressDefault")}</Badge> : null}
      </div>

      <div className="text-sm leading-7 text-ink-secondary" onClick={onSelect}>
        <p>{address.recipient_name}</p>
        <p dir="ltr" className="text-start">{address.phone}</p>
        <p className="truncate">{address.address_line}</p>
      </div>
      <Button type="button" variant="outline" size="sm" onClick={onOpen} className="w-fit rounded-full">
        {t("addressEdit")}
      </Button>
    </div>
  );
}
