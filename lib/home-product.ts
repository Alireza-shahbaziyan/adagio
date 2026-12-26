import { getVariantPrice, parseBackendAmount, type BackendAmount } from "@/lib/price";
import type { Product, ProductVariant } from "@/types/products";
import type { Locale } from "@/lib/i18n/config";
import { findFirstAvailableVariant, isVariantInStock } from "@/utils/variant";

const WEIGHT_UNIT_PATTERN = new RegExp(
  [
    "(\\d+(?:[.,]\\d+)?)\\s*(",
    // kilograms first so "kg" is not read as grams
    "kilograms?|kilogrammes?|kgs?|kg|کیلوگرم|کیلو|كيلوغرام|كيلو|كجم|кг|килограмм(?:ов|а)?",
    "|",
    "grams?|grammes?|grs?|gr|g|گرم|گرمی|غرام|г|грамм(?:ов|а)?",
    ")",
  ].join(""),
  "i",
);

const KILOGRAM_UNITS = new Set([
  "kilogram",
  "kilograms",
  "kilogramme",
  "kilogrammes",
  "kg",
  "kgs",
  "کیلوگرم",
  "کیلو",
  "كيلوغرام",
  "كيلو",
  "كجم",
  "кг",
  "килограмм",
  "килограмма",
  "килограммов",
]);

function normalizeDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (character) => {
    const code = character.charCodeAt(0);
    if (code >= 0x06f0 && code <= 0x06f9) return String(code - 0x06f0);
    if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660);
    return character;
  });
}

/** Returns the backend-provided package label for a variant, without inventing one. */
export function getVariantWeightLabel(variant: ProductVariant | null | undefined): string | null {
  if (!variant) return null;

  const candidates = [
    variant.size_name,
    variant.size?.label,
    ...(variant.size?.attributes ?? []).map((attribute) => attribute.value),
  ]
    .map((candidate) => candidate?.trim())
    .filter((candidate): candidate is string => Boolean(candidate));

  return (
    candidates.find((candidate) =>
      WEIGHT_UNIT_PATTERN.test(normalizeDigits(candidate).replace(/\u200c/g, "").toLowerCase()),
    ) ??
    candidates[0] ??
    null
  );
}

/** Converts a package label such as "250 g" or "۱ کیلوگرم" to kilograms. */
export function parseWeightKilograms(label: string | null | undefined): number | null {
  if (!label) return null;

  const normalized = normalizeDigits(label.trim().toLowerCase())
    .replace(/\u200c/g, "")
    .replace(/,/g, ".");
  const match = normalized.match(WEIGHT_UNIT_PATTERN);
  if (!match) return null;

  const amount = Number(match[1]);
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const unit = match[2]?.trim().toLowerCase();
  if (!unit) return null;

  // Persian/Arabic suffixes are matched without a word boundary, so compare prefixes too.
  const isKilogram = [...KILOGRAM_UNITS].some(
    (candidate) => unit === candidate || unit.startsWith(candidate),
  );

  return isKilogram ? amount : amount / 1000;
}

/**
 * Display-only price per kilogram derived from the backend price and package label.
 * This never affects cart, order or backend pricing.
 */
export function getPricePerKilogram(
  price: BackendAmount,
  weightLabel: string | null | undefined,
): number | null {
  const amount = parseBackendAmount(price);
  const kilograms = parseWeightKilograms(weightLabel);
  if (amount === null || kilograms === null) return null;
  return amount / kilograms;
}

/** Chooses the variant shown on a product card, preferring purchasable, priced options. */
export function selectDisplayVariant(
  product: Product,
  locale: Locale = "fa",
): ProductVariant | null {
  const variants = product.variants ?? [];
  return (
    variants.find(
      (variant) =>
        isVariantInStock(variant) &&
        parseBackendAmount(getVariantPrice(variant, locale)) !== null,
    ) ??
    variants.find(
      (variant) => parseBackendAmount(getVariantPrice(variant, locale)) !== null,
    ) ??
    findFirstAvailableVariant(variants) ??
    variants[0] ??
    null
  );
}
