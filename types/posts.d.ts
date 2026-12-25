// @/types/posts.d.ts
import PaginatedResponse from "@/types/response";
import { Product } from "./products";

import type { Locale } from "@/lib/i18n/config";

export interface PostAuthor {
  full_name: string;
  avatar: string | null;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  featured_image: string | null;
  category: string | null;
  author: PostAuthor | string;
  published_at: string | null;
  view_count: number;
  featured?: boolean;
  language?: Locale | string;
}

export type PostsResponse = PaginatedResponse<Post>;

export interface PostMedia {
  id: number;
  file: string;
  alt_text: string;
  is_video: boolean | string;
}

export interface PostMetaTag {
  title: string;
  description: string;
  canonical_url: string;
  is_indexable: boolean;
  og_title: string;
  og_description: string;
  og_image: string;
  twitter_card: string;
}

export interface PostDetail {
  id: number;
  title: string;
  slug: string;
  language?: Locale | string;
  excerpt: string;
  content_html: string;
  featured_image: string | null;
  category: string | null;
  author: PostAuthor | string;
  view_count: number;
  allow_comments: boolean;
  media: PostMedia[];
  meta_tag: PostMetaTag | null;
  json_ld: Record<string, unknown> | null;
  breadcrumb_ld: Record<string, unknown> | null;
  published_at: string | null;
  updated_at: string | null;
  related_products: Product[];
}
