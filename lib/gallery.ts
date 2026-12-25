import type { CustomerGalleryItem, GalleryResponse } from "@/types/gallery";
import { backend } from "@/utils/getURL";

export async function getCustomerGallery(
  pageSize = 8,
): Promise<CustomerGalleryItem[] | null> {
  try {
    const res = await fetch(
      `${backend}/api/gallery/customers/?page=1&page_size=${pageSize}`,
      { next: { revalidate: 3600 } },
    );

    if (!res.ok) return null;
    const data = (await res.json()) as GalleryResponse;
    return data.results ?? [];
  } catch {
    return null;
  }
}
