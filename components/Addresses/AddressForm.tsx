"use client";

import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";

import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useAppState } from "@/lib/app-state";
import { IRAN_PHONE_PATTERN } from "@/lib/auth";
import { useCreateAddress, useUpdateAddress } from "@/lib/addresses";
import { useCities, useProvinces } from "@/lib/locations";
import { useI18n } from "@/lib/i18n/client";
import type { Address, AddressPayload } from "@/types/address";
import Select from "./Select";

const EMPTY_ADDRESS: AddressPayload = {
  title: "",
  recipient_name: "",
  phone: "",
  province: 0,
  city: 0,
  postal_code: "",
  address_line: "",
  is_default: false,
};

export default function AddressForm({
  address,
  onSuccess,
}: {
  address?: Address;
  onSuccess: (address: Address) => void;
}) {
  const { t } = useI18n();
  const { showToast } = useAppState();
  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const { data: provinces } = useProvinces();
  const isEdit = Boolean(address);
  const isPending = createAddress.isPending || updateAddress.isPending;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AddressPayload>({
    defaultValues: address ?? EMPTY_ADDRESS,
  });

  const provinceId = watch("province");
  const { data: cities, isLoading: citiesLoading } = useCities(provinceId || null);
  const initialProvinceId = useRef(address?.province ?? 0);

  useEffect(() => {
    if (!provinceId) {
      setValue("city", 0);
      return;
    }
    if (provinceId === initialProvinceId.current) return;
    setValue("city", 0);
  }, [provinceId, setValue]);

  const onSubmit = handleSubmit((data) => {
    if (isEdit && address) {
      updateAddress.mutate(
        { id: address.id, payload: data },
        {
          onSuccess: (savedAddress) => {
            showToast(t("addressSavedToast"));
            onSuccess(savedAddress);
          },
          onError: (error) => showToast(error.message),
        },
      );
      return;
    }

    createAddress.mutate(data, {
      onSuccess: (savedAddress) => {
        showToast(t("addressAddedToast"));
        onSuccess(savedAddress);
      },
      onError: (error) => showToast(error.message),
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.title)}>
            <FieldLabel htmlFor="address-title">{t("addressFormTitle")}</FieldLabel>
            <Input
              id="address-title"
              autoComplete="off"
              placeholder={t("addressFormTitlePlaceholder")}
              aria-invalid={Boolean(errors.title)}
              {...register("title", { required: true })}
            />
            {errors.title && <FieldError>{t("addressFormErrTitle")}</FieldError>}
          </Field>

          <Field data-invalid={Boolean(errors.recipient_name)}>
            <FieldLabel htmlFor="address-recipient">{t("addressFormRecipient")}</FieldLabel>
            <Input
              id="address-recipient"
              autoComplete="name"
              aria-invalid={Boolean(errors.recipient_name)}
              {...register("recipient_name", { required: true })}
            />
            {errors.recipient_name && <FieldError>{t("addressFormErrRecipient")}</FieldError>}
          </Field>
        </div>

        <Field data-invalid={Boolean(errors.phone)}>
          <FieldLabel htmlFor="address-phone">{t("addressFormPhone")}</FieldLabel>
          <Input
            id="address-phone"
            dir="ltr"
            inputMode="numeric"
            autoComplete="tel"
            placeholder={t("addressFormPhonePlaceholder")}
            aria-invalid={Boolean(errors.phone)}
            className="text-start tracking-wide"
            {...register("phone", { required: true, pattern: IRAN_PHONE_PATTERN })}
          />
          {errors.phone && <FieldError>{t("addressFormErrPhone")}</FieldError>}
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.province)}>
            <FieldLabel htmlFor="address-province">{t("addressFormProvince")}</FieldLabel>
            <Select
              id="address-province"
              aria-invalid={Boolean(errors.province)}
              {...register("province", {
                required: true,
                valueAsNumber: true,
                validate: (value) => value > 0,
              })}
            >
              <option value={0} disabled>{t("addressFormSelect")}</option>
              {provinces?.map((province) => (
                <option key={province.id} value={province.id}>{province.name}</option>
              ))}
            </Select>
            {errors.province && <FieldError>{t("addressFormErrProvince")}</FieldError>}
          </Field>

          <Field data-invalid={Boolean(errors.city)}>
            <FieldLabel htmlFor="address-city">{t("addressFormCity")}</FieldLabel>
            <Select
              id="address-city"
              disabled={!provinceId || citiesLoading}
              aria-invalid={Boolean(errors.city)}
              {...register("city", {
                required: true,
                valueAsNumber: true,
                validate: (value) => value > 0,
              })}
            >
              <option value={0} disabled>
                {!provinceId
                  ? t("addressFormSelectProvince")
                  : citiesLoading
                    ? t("addressFormCitiesLoading")
                    : t("addressFormSelect")}
              </option>
              {cities?.map((city) => (
                <option key={city.id} value={city.id}>{city.name}</option>
              ))}
            </Select>
            {errors.city && <FieldError>{t("addressFormErrCity")}</FieldError>}
          </Field>
        </div>

        <Field data-invalid={Boolean(errors.postal_code)}>
          <FieldLabel htmlFor="address-postal">{t("addressFormPostalCode")}</FieldLabel>
          <Input
            id="address-postal"
            dir="ltr"
            inputMode="numeric"
            autoComplete="postal-code"
            aria-invalid={Boolean(errors.postal_code)}
            className="text-start tracking-wide"
            {...register("postal_code", { required: true, pattern: /^\d{10}$/ })}
          />
          {errors.postal_code && <FieldError>{t("addressFormErrPostal")}</FieldError>}
        </Field>

        <Field data-invalid={Boolean(errors.address_line)}>
          <FieldLabel htmlFor="address-line">{t("addressFormAddressLine")}</FieldLabel>
          <Textarea
            id="address-line"
            autoComplete="street-address"
            aria-invalid={Boolean(errors.address_line)}
            {...register("address_line", { required: true })}
          />
          {errors.address_line && <FieldError>{t("addressFormErrAddress")}</FieldError>}
        </Field>
      </FieldGroup>

      <Button type="submit" disabled={isPending} className="mt-6 w-full rounded-full py-5">
        {isPending ? t("addressFormSaving") : t("addressFormSave")}
      </Button>
    </form>
  );
}
