import { describe, expect, it } from "vitest";

import {
  absoluteAssetUrl,
  canonicalUrl,
  normalizeCanonicalPath,
  SITE_URL,
} from "./site";

describe("canonical URL helpers", () => {
  it("maps obsolete store detail URLs to clean canonical paths", () => {
    expect(
      normalizeCanonicalPath(
        "https://adagiostyle.ir/store/products/test/",
      ),
    ).toBe("/products/test");
    expect(
      normalizeCanonicalPath(
        "https://adagiostyle.ir/store/collections/basic/",
      ),
    ).toBe("/collections/basic");
    expect(
      normalizeCanonicalPath(
        "https://adagiostyle.ir/store/categories/shirts/",
      ),
    ).toBe("/categories/shirts");
    expect(
      normalizeCanonicalPath(
        "https://adagiostyle.ir/store/blog/article/",
      ),
    ).toBe("/blog/article");
  });

  it("rejects localhost and non-production origins from canonical output", () => {
    const canonical = canonicalUrl(
      "http://localhost:3030/store/products/test/",
    );

    expect(canonical).toBe(`${SITE_URL}/products/test`);
    expect(canonical).not.toContain("localhost");
    expect(canonical).not.toContain("/store/products/");
  });

  it("keeps the root canonical stable without a trailing slash", () => {
    expect(canonicalUrl("/")).toBe(SITE_URL);
    expect(canonicalUrl("")).toBe(SITE_URL);
  });

  it("strips query strings and fragments from canonical URLs", () => {
    expect(
      normalizeCanonicalPath(
        "https://adagiostyle.ir/products/test?utm=1#gallery",
      ),
    ).toBe("/products/test");
  });

  it("upgrades backend media URLs to HTTPS and rejects local media", () => {
    expect(
      absoluteAssetUrl(
        "http://api.adagiostyle.ir/media/catalog/product.webp",
      ),
    ).toBe(
      "https://api.adagiostyle.ir/media/catalog/product.webp",
    );
    expect(
      absoluteAssetUrl("http://localhost:8000/media/product.webp"),
    ).toBeNull();
  });
});
