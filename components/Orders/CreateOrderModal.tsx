"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useCreateOrders } from "@/hooks/useOrders";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { useAppState } from "@/lib/app-state";
import { useI18n } from "@/lib/i18n/client";

interface CreateOrderModalProps {
  addressId: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  onSuccess?: (orderToken: string) => void;
}

export default function CreateOrderModal({
  addressId,
  open,
  setOpen,
  onSuccess,
}: CreateOrderModalProps) {
  const { t, direction } = useI18n();
  const { mutate: createOrder, isPending: isCreatingOrder, error: createOrderError } = useCreateOrders();
  const { showToast } = useAppState();

  const createOrderSchema = useMemo(
    () =>
      z.object({
        orderDetails: z
          .string()
          .trim()
          .max(500, t("ordersNoteMax"))
          .refine((value) => value === "" || value.length >= 3, t("ordersNoteMin")),
      }),
    [t],
  );
  type CreateOrderFormData = z.infer<typeof createOrderSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateOrderFormData>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: { orderDetails: "" },
  });

  const onSubmit = (data: CreateOrderFormData) => {
    createOrder(
      { addressId, customerNote: data.orderDetails },
      {
        onSuccess: (order) => {
          setOpen(false);
          onSuccess?.(order.token);
        },
        onError: (error) => {
          showToast(error instanceof Error && error.message ? error.message : t("ordersCreateError"));
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent dir={direction} closeLabel={t("close")} className="max-h-[90vh] overflow-y-auto rounded-2xl p-6 sm:max-w-md">
        <DialogHeader className="space-y-2 text-start">
          <DialogTitle className="text-xl font-bold">{t("ordersCreateTitle")}</DialogTitle>
          <DialogDescription className="text-sm leading-7">{t("ordersCreateDesc")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-3 space-y-5" noValidate>
          <div className="space-y-2">
            <label htmlFor="orderDetails" className="text-sm font-medium text-popover-foreground">
              {t("ordersNoteLabel")}{" "}
              <span className="font-normal text-ink-secondary">({t("ordersNoteOptional")})</span>
            </label>
            <Textarea
              id="orderDetails"
              {...register("orderDetails")}
              placeholder={t("ordersNotePlaceholder")}
              disabled={isCreatingOrder}
              className="mt-2 min-h-28 resize-none rounded-xl px-4 py-3 text-sm leading-6"
            />
            {errors.orderDetails && (
              <p className="text-sm text-danger" role="alert">{errors.orderDetails.message}</p>
            )}
          </div>

          {createOrderError && (
            <p className="feedback-error rounded-xl px-4 py-3 text-sm leading-6" role="alert">
              {createOrderError.message || t("ordersCreateError")}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <Button type="button" variant="outline" className="h-11 flex-1 rounded-xl" onClick={() => setOpen(false)} disabled={isCreatingOrder}>
              {t("cancel")}
            </Button>
            <Button type="submit" className="h-11 flex-1 rounded-xl" disabled={isCreatingOrder}>
              {isCreatingOrder ? t("ordersCreating") : t("ordersCreateSubmit")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
