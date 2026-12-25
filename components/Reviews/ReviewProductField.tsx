"use client";

import ProductPicker, { type PickedProduct } from "@/components/Reviews/ProductPicker";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { useI18n } from "@/lib/i18n/client";

/**
 * Product association field for the dashboard review modal: a search-and-
 * select picker, or a read-only summary when editing an existing review.
 */
export default function ReviewProductField({
  pickedProduct,
  onPick,
  readOnlyTitle,
  invalid,
  errorMessage,
  disabled = false,
}: {
  pickedProduct: PickedProduct | null;
  onPick: (product: PickedProduct | null) => void;
  /** Set in edit mode to keep the association fixed. */
  readOnlyTitle?: string;
  invalid?: boolean;
  errorMessage?: string;
  disabled?: boolean;
}) {
  const { t } = useI18n();

  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor="review-product">{t("reviewsProductLabel")}</FieldLabel>
      {readOnlyTitle ? (
        <>
          <p className="rounded-xl border border-line-subtle bg-background px-4 py-3 text-sm font-bold">
            {readOnlyTitle}
          </p>
          <FieldDescription>{t("reviewsProductReadonly")}</FieldDescription>
        </>
      ) : (
        <ProductPicker
          value={pickedProduct}
          onChange={onPick}
          disabled={disabled}
          invalid={invalid}
        />
      )}
      {errorMessage ? <FieldError>{errorMessage}</FieldError> : null}
    </Field>
  );
}
