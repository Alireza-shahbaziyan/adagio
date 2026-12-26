import type { Locale } from "@/lib/i18n/config";
import type { Post, PostDetail, PostsResponse } from "@/types/posts";
import { backend } from "@/utils/getURL";

export type BlogListParams = {
  ordering?: string;
  page?: number;
  pageSize?: number;
  featured?: boolean;
  period?: "today" | "week" | "month" | "year";
  search?: string;
};

export async function getBlogPosts(
  locale: Locale,
  params: BlogListParams = {},
): Promise<PostsResponse> {
  const query = new URLSearchParams({
    lang: locale,
    page: String(params.page ?? 1),
  });

  if (params.pageSize) query.set("page_size", String(params.pageSize));
  if (params.ordering) query.set("ordering", params.ordering);
  if (params.featured !== undefined) query.set("featured", String(params.featured));
  if (params.period) query.set("period", params.period);
  if (params.search?.trim()) query.set("search", params.search.trim());

  const res = await fetch(`${backend}/api/blog/posts/?${query.toString()}`, {
    next: { revalidate: 300, tags: ["posts"] },
  });

  if (!res.ok) throw new Error(`Failed to fetch posts (${res.status})`);
  return res.json() as Promise<PostsResponse>;
}

export async function getBlogPostsSafe(
  locale: Locale,
  params: BlogListParams = {},
): Promise<Post[] | null> {
  try {
    const data = await getBlogPosts(locale, params);
    return data.results ?? [];
  } catch {
    return null;
  }
}

export async function getPostBySlug(
  slug: string,
  locale: Locale,
): Promise<PostDetail | null> {
  const decodedSlug = decodeBlogSlug(slug);
  if (!decodedSlug) return null;

  const res = await fetch(
    `${backend}/api/blog/posts/${encodeURIComponent(decodedSlug)}/?lang=${locale}`,
    {
      next: {
        revalidate: 300,
        tags: ["posts", `post:${decodedSlug}`],
      },
    },
  );

  // Only a genuine backend 404 means the post does not exist. Transport and
  // upstream failures must surface through the error boundary instead of
  // turning valid posts into false 404 pages.
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Failed to fetch post (${res.status})`);
  }

  return res.json() as Promise<PostDetail>;
}

/**
 * Next.js dynamic route params arrive percent-encoded for non-ASCII slugs
 * (for example Persian blog slugs). Decode once before re-encoding the slug
 * for the backend request so it is never double-encoded.
 */
export function decodeBlogSlug(slug: string): string {
  const trimmed = slug.trim();
  if (!trimmed) return "";
  try {
    return decodeURIComponent(trimmed);
  } catch {
    return trimmed;
  }
}
