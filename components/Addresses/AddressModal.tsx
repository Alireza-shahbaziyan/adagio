"use client";

import { useEffect, useState } from "react";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppState } from "@/lib/app-state";
import { useDeleteAddress } from "@/lib/addresses";
import { useCities, useProvinces } from "@/lib/locations";
import { useI18n } from "@/lib/i18n/client";
import AddressForm from "@/components/Addresses/AddressForm";
import type { Address } from "@/types/address";

type Mode = "create" | "view" | "edit";

export default function AddressModal({
  open,
  mode,
  address,
  onOpenChange,
  onModeChange,
  onSaved,
}: {
  open: boolean;
  mode: Mode;
  address?: Address;
  onOpenChange: (open: boolean) => void;
  onModeChange: (mode: Mode) => void;
  onSaved?: (address: Address) => void;
}) {
  const { t, direction } = useI18n();
  const { showToast } = useAppState();
  const deleteAddress = useDeleteAddress();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { data: provinces } = useProvinces();
  const { data: cities } = useCities(address?.province ?? null);

  useEffect(() => {
    if (!open) setConfirmingDelete(false);
  }, [open]);

  function handleOpenChange(next: boolean) {
    onOpenChange(next);
    if (!next) setConfirmingDelete(false);
  }

  function handleDelete() {
    if (!address) return;
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }
    deleteAddress.mutate(address.id, {
      onSuccess: () => {
        showToast(t("addressDeletedToast"));
        handleOpenChange(false);
      },
      onError: (error) => {
        showToast(error.message);
        setConfirmingDelete(false);
      },
    });
  }

  const provinceName = provinces?.find((province) => province.id === address?.province)?.name;
  const cityName = cities?.find((city) => city.id === address?.city)?.name;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent dir={direction} closeLabel={t("close")} className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {mode === "view" && address ? (
          <div className="flex flex-col gap-5">
            <h2 className="font-display text-2xl font-semibold text-popover-foreground">{address.title}</h2>
            <div className="text-sm leading-8 text-ink-secondary">
              <p className="font-bold text-popover-foreground">{address.recipient_name}</p>
              <p dir="ltr" className="text-start">{address.phone}</p>
              <p>
                {provinceName ?? <Skeleton className="inline-block h-4 w-16 align-middle" />}
                {" / "}
                {cityName ?? <Skeleton className="inline-block h-4 w-16 align-middle" />}
              </p>
              <p dir="ltr" className="text-start">{address.postal_code}</p>
              <p>{address.address_line}</p>
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="outline" className="flex-1 rounded-full" onClick={() => onModeChange("edit")}>
                {t("addressEdit")}
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={deleteAddress.isPending}
                className="flex-1 rounded-full"
                onClick={handleDelete}
              >
                {deleteAddress.isPending
                  ? t("addressDeleting")
                  : confirmingDelete
                    ? t("addressDeleteConfirm")
                    : t("addressDelete")}
              </Button>
            </div>
          </div>
        ) : (
          <AddressForm
            address={mode === "edit" ? address : undefined}
            onSuccess={(savedAddress) => {
              onSaved?.(savedAddress);
              handleOpenChange(false);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
