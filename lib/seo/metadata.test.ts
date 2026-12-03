import { describe, expect, it } from "vitest";

import { createNoIndexMetadata, createSeoMetadata } from "./metadata";

function flatten(metadata: unknown): string {
  return JSON.stringify(metadata);
}

describe("createSeoMetadata", () => {
  it("builds one clean canonical URL and absolute social images", () => {
    const metadata = createSeoMetadata({
      title: "محصول تست",
      description: "توضیحات تست",
      path: "/store/products/legacy-slug",
      image:
        "http://api.adagiostyle.ir/media/catalog/products/test.webp",
    });

    expect(metadata.alternates?.canonical).toMatch(
      /^https:\/\/[^/]+\/products\/legacy-slug$/,
    );
    expect(flatten(metadata)).not.toContain("/store/products/");
    expect(flatten(metadata)).not.toContain("localhost");
    expect(flatten(metadata)).not.toContain("http://");
    expect(metadata.openGraph?.images).toEqual([
      {
        url: expect.stringMatching(
          /^https:\/\/.+\/media\/catalog\/products\/test\.webp$/,
        ),
        alt: "محصول تست",
      },
    ]);
  });

  it("normalizes article dates and author metadata", () => {
    const metadata = createSeoMetadata({
      title: "مقاله تست",
      description: "توضیحات مقاله",
      path: "/blog/tv-girl-01",
      type: "article",
      publishedTime: "1405-05-17T11:11:11+03:25:44",
      modifiedTime: "2026-11-01T16:07:15.403777+03:30",
      authors: ["علیرضا شهبازیان"],
    });

    const openGraph = metadata.openGraph;

    expect(openGraph).toMatchObject({
      type: "article",
      url: expect.stringMatching(/\/blog\/tv-girl-01$/),
      publishedTime: "2026-08-08T07:41:11.000Z",
      modifiedTime: "2026-11-01T12:37:15.403Z",
      authors: ["علیرضا شهبازیان"],
    });
  });

  it("preserves noindex decisions", () => {
    const metadata = createSeoMetadata({
      title: "محصول غیرفعال",
      description: "توضیحات",
      path: "/products/inactive",
      robots: { index: false, follow: true },
    });

    expect(metadata.robots).toEqual({
      index: false,
      follow: true,
    });
  });

  it("keeps private pages out of the index", () => {
    const metadata = createNoIndexMetadata("سبد خرید | آداجیو");

    expect(metadata.robots).toEqual({
      index: false,
      follow: false,
    });
    expect(metadata.alternates).toBeUndefined();
  });
});
