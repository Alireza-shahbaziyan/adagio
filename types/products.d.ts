import { PaginatedResponse } from "./response";

export type ProductMediaKind =
  | "gallery"
  | "size_chart"
  | "fabric_guide"
  | "design";

export interface ProductImage {
  id: number;
  image: string | null;
  media_kind: ProductMediaKind | string;
  caption: string;
  alt_text: string;
  is_primary: boolean;
}

export interface SizeAttribute {
  key: string;
  value: string;
  sort_order: number;
}

export interface Size {
  name: string;
  label: string;
  attributes: SizeAttribute[] | null;
}

export interface ProductVariant {
  id: number;
  sku: string;
  size: Size | null;
  size_name: string;
  price: number | null;
  compare_price: number | null;
  /** USD equivalent returned by the backend for non-Persian locales. */
  price_usd?: string | null;
  compare_price_usd?: string | null;
  stock: number;
  is_active: boolean;
}

export interface Audio {
  id: number;
  title: string;
  artist: string;
  url: string;
  cover: string | null;
}

export interface Product {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  featured: boolean;
  published_at: string | null;
  images: ProductImage[];
  variants: ProductVariant[];
  /** Legacy/extra payload fields tolerated at the boundary but never rendered. */
  status?: string;
  audio?: Audio | null;
  collections_list?: unknown;
}

export type ProductsResponse = PaginatedResponse<Product>;
