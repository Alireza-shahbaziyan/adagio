import type { Audio, ProductImage, ProductVariant } from "./products";
import type { CategoryMinimal } from "./category";

export type ProductStatus = "draft" | "active" | "archived";

export interface ProductMetaTag {
  title?: string;
  description?: string;
  canonical_url?: string | null;
  is_indexable?: boolean;
  og_title?: string;
  og_description?: string;
  og_image?: string | null;
  twitter_card?: string;
}

export interface Product {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  status: ProductStatus;
  published_at: string | null;
  featured: boolean;
  /** Returned by some backend responses; intentionally ignored by the storefront. */
  collections?: unknown;
  category: CategoryMinimal;
  images: ProductImage[];
  audio: Audio | null;
  variants: ProductVariant[];
  is_in_wishlist: boolean;
  meta_tag: ProductMetaTag | null;
  json_ld: Record<string, unknown> | null;
  breadcrumb_ld: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}
