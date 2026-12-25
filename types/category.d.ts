import type { PaginatedResponse } from "./response";
import type { Product } from "./products";
import type { ProductMetaTag } from "./singleProduct";

export interface CategoryMinimal {
  id: number;
  title: string;
  slug: string;
  short_description?: string;
  image?: string | null;
  image_dark?: string | null;
  is_active?: boolean;
  parent: number | null;
}

export type Category = CategoryMinimal;

export type CategoryList = CategoryMinimal;

export interface CategoryDetail {
  id: number;
  title: string;
  slug: string;
  parent: number | null;
  parent_detail: CategoryList | null;
  short_description: string;
  description: string;
  is_active: boolean;
  image: string | null;
  image_dark: string | null;
  children: CategoryList[];
  products: Product[];
  meta_tag: ProductMetaTag | null;
  json_ld: Record<string, unknown> | null;
  breadcrumb_ld: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export type CategoriesResponse = PaginatedResponse<CategoryList>;
