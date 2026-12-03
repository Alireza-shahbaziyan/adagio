import type { Post, PostAuthor } from "@/types/posts";

type AuthorInput = PostAuthor | string | null | undefined;

export function getAuthorName(author: AuthorInput): string {
  if (typeof author === "string") {
    return author.trim();
  }

  return author?.full_name?.trim() ?? "";
}

export function getAuthorAvatar(author: AuthorInput): string | null {
  if (!author || typeof author === "string") return null;
  return author.avatar?.trim() || null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getBackendArticleSection(
  jsonLd: Record<string, unknown> | null | undefined,
): string | null {
  if (!isRecord(jsonLd)) return null;
  const section = jsonLd.articleSection;
  return typeof section === "string" && section.trim()
    ? section.trim()
    : null;
}

function looksLikeSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(value);
}

/**
 * Backend list responses occasionally put a category slug in `category` while
 * the detail payload carries the human-readable label in
 * `json_ld.articleSection`. Prefer the real label, and never invent one.
 */
export function getPostCategoryLabel(
  post: Pick<Post, "category"> & {
    json_ld?: Record<string, unknown> | null;
  },
): string | null {
  const category = post.category?.trim();
  if (!category) {
    return getBackendArticleSection(post.json_ld);
  }

  if (looksLikeSlug(category)) {
    // A slug is not a human-readable article section. Use the backend's
    // resolved label when available, otherwise omit the category rather than
    // publishing a raw slug as visible copy or structured data.
    return getBackendArticleSection(post.json_ld);
  }

  return category;
}
