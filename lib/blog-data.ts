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
  try {
    const res = await fetch(
      `${backend}/api/blog/posts/${encodeURIComponent(slug)}/?lang=${locale}`,
      {
        next: {
          revalidate: 300,
          tags: ["posts", `post:${slug}`],
        },
      },
    );

    if (!res.ok) return null;
    return res.json() as Promise<PostDetail>;
  } catch {
    return null;
  }
}
