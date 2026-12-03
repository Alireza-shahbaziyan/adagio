import type { MetadataRoute } from "next";

import { buildSitemap } from "@/lib/seo/sitemap";

/**
 * The sitemap is regenerated at most every five minutes as a fallback. The
 * authoritative path is on-demand: `/api/revalidate` calls
 * `revalidateTag("sitemap")` + `revalidatePath("/sitemap.xml")` whenever the
 * backend reports a product, collection, category or post change.
 */
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemap();
}
