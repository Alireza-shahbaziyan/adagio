import { describe, expect, it } from "vitest";

import { postFixture, productFixture } from "@/test/seo-fixtures";
import type { Post } from "@/types/posts";
import {
  createArticlePageNodes,
  createBlogListingNodes,
  createBreadcrumbNode,
  createHomePageNode,
  createJsonLdGraph,
  createProductPageNodes,
  type JsonLdGraph,
  type JsonLdNode,
  type JsonLdValue,
} from "./schema";
import { BLOG_PATH, SITE_URL, blogPostPath } from "./site";

function asNode(value: JsonLdValue | undefined): JsonLdNode | null {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return null;
  }

  return value;
}

function findNode(
  graph: JsonLdGraph,
  type: string,
): JsonLdNode {
  const node = graph["@graph"].find(
    (item) => item["@type"] === type,
  );

  if (!node) {
    throw new Error(`Missing JSON-LD node: ${type}`);
  }

  return node;
}

function findNodeById(
  graph: JsonLdGraph,
  id: string,
): JsonLdNode {
  const node = graph["@graph"].find((item) => item["@id"] === id);

  if (!node) {
    throw new Error(`Missing JSON-LD node id: ${id}`);
  }

  return node;
}

function list(value: JsonLdValue | undefined): JsonLdValue[] {
  return Array.isArray(value) ? value : [];
}

function collectOnlyIdReferences(
  value: JsonLdValue | undefined,
  references: string[],
): void {
  if (Array.isArray(value)) {
    for (const item of value) {
      collectOnlyIdReferences(item, references);
    }
    return;
  }

  const node = asNode(value);
  if (!node) return;

  const keys = Object.keys(node);

  if (
    keys.length === 1 &&
    keys[0] === "@id" &&
    typeof node["@id"] === "string"
  ) {
    references.push(node["@id"]);
    return;
  }

  for (const child of Object.values(node)) {
    collectOnlyIdReferences(child, references);
  }
}

function expectReferencesResolve(graph: JsonLdGraph): void {
  const references: string[] = [];
  collectOnlyIdReferences(
    graph as unknown as JsonLdValue,
    references,
  );
  const graphIds = new Set(
    graph["@graph"]
      .map((node) => node["@id"])
      .filter((id): id is string => typeof id === "string"),
  );

  for (const reference of references) {
    expect(
      graphIds.has(reference),
      `Unresolved JSON-LD reference: ${reference}`,
    ).toBe(true);
  }
}

function asPost(post: typeof postFixture): Post {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    featured_image: post.featured_image,
    category: post.category,
    author: post.author,
    published_at: post.published_at,
    view_count: post.view_count,
  };
}

describe("global graph", () => {
  it("includes exactly one stable Organization and WebSite", () => {
    const graph = createJsonLdGraph([]);
    const organizations = graph["@graph"].filter(
      (node) => node["@type"] === "Organization",
    );
    const websites = graph["@graph"].filter(
      (node) => node["@type"] === "WebSite",
    );

    expect(organizations).toHaveLength(1);
    expect(websites).toHaveLength(1);
    expect(organizations[0]["@id"]).toBe(
      `${SITE_URL}/#organization`,
    );
    expect(websites[0]["@id"]).toBe(`${SITE_URL}/#website`);
    expect(websites[0]["publisher"]).toEqual({
      "@id": organizations[0]["@id"],
    });
  });

  it("rejects duplicate node ids inside a page graph", () => {
    const breadcrumb = createBreadcrumbNode([
      { name: "خانه", path: "/" },
      { name: "درباره", path: "/about" },
    ]);

    const graph = createJsonLdGraph([breadcrumb, breadcrumb]);
    const ids = graph["@graph"].map((node) => node["@id"]);
    const unique = new Set(ids);

    expect(ids).toHaveLength(unique.size);
  });
});

describe("homepage schema", () => {
  it("connects the homepage WebPage to the site entities", () => {
    const graph = createJsonLdGraph([createHomePageNode()]);
    const page = findNode(graph, "WebPage");
    const organization = findNode(graph, "Organization");
    const website = findNode(graph, "WebSite");

    expect(page["@id"]).toBe(`${SITE_URL}/#webpage`);
    expect(page["url"]).toBe(SITE_URL);
    expect(page["isPartOf"]).toEqual({ "@id": website["@id"] });
    expect(page["about"]).toEqual({ "@id": organization["@id"] });
    expect(page["publisher"]).toEqual({
      "@id": organization["@id"],
    });
    expect(page["inLanguage"]).toBe("fa-IR");
    expect(asNode(page["primaryImageOfPage"])?.["url"]).toMatch(
      /^https:\/\/.+\/assets\/slider\/s_1\.webp$/,
    );
    expect(page["breadcrumb"]).toBeUndefined();
  });
});

describe("blog listing schema", () => {
  const posts: Post[] = [
    asPost(postFixture),
    {
      ...asPost(postFixture),
      id: 2,
      title: "مقاله دوم",
      slug: "second-post",
      category: "موسیقی",
    },
  ];

  it("builds CollectionPage, Blog, ItemList and resolvable BlogPostings", () => {
    const graph = createJsonLdGraph(createBlogListingNodes(posts));
    const collectionPage = findNode(graph, "CollectionPage");
    const blog = findNode(graph, "Blog");
    const itemList = findNode(graph, "ItemList");
    const breadcrumb = findNode(graph, "BreadcrumbList");
    const blogUrl = `${SITE_URL}${BLOG_PATH}`;

    expect(collectionPage["@id"]).toBe(`${blogUrl}#webpage`);
    expect(collectionPage["url"]).toBe(blogUrl);
    expect(collectionPage["mainEntity"]).toEqual({
      "@id": `${blogUrl}#blog`,
    });
    expect(collectionPage["breadcrumb"]).toEqual({
      "@id": breadcrumb["@id"],
    });

    expect(blog["@id"]).toBe(`${blogUrl}#blog`);
    expect(blog["mainEntity"]).toEqual({
      "@id": `${blogUrl}#itemlist`,
    });
    expect(blog["blogPost"]).toEqual([
      {
        "@id": `${SITE_URL}${blogPostPath("tv-girl-01")}#article`,
      },
      {
        "@id": `${SITE_URL}${blogPostPath("second-post")}#article`,
      },
    ]);

    expect(itemList["numberOfItems"]).toBe(2);
    const items = list(itemList["itemListElement"]);
    expect(items).toHaveLength(2);
    expect(asNode(items[0])?.["position"]).toBe(1);
    expect(asNode(items[1])?.["position"]).toBe(2);
    expect(asNode(asNode(items[0])?.["item"])?.["@id"]).toBe(
      `${SITE_URL}${blogPostPath("tv-girl-01")}#article`,
    );

    const articles = graph["@graph"].filter(
      (node) => node["@type"] === "BlogPosting",
    );
    expect(articles).toHaveLength(2);
    for (const article of articles) {
      expect(article["isPartOf"]).toEqual({
        "@id": `${blogUrl}#blog`,
      });
      expect(asNode(article["author"])?.["name"]).toBe(
        "علیرضا شهبازیان",
      );
    }

    expectReferencesResolve(graph);
  });

  it("only lists posts passed for the current page", () => {
    const graph = createJsonLdGraph(
      createBlogListingNodes([posts[0]]),
    );
    const blog = findNode(graph, "Blog");
    const itemList = findNode(graph, "ItemList");

    expect(list(blog["blogPost"])).toHaveLength(1);
    expect(itemList["numberOfItems"]).toBe(1);
  });

  it("omits an empty ItemList", () => {
    const graph = createJsonLdGraph(createBlogListingNodes([]));
    const types = graph["@graph"].map((node) => node["@type"]);

    expect(types).not.toContain("ItemList");
    expect(types).toContain("Blog");
    expect(types).toContain("CollectionPage");
  });
});

describe("blog article schema", () => {
  it("connects BlogPosting, WebPage and Blog with resolvable references", () => {
    const graph = createJsonLdGraph(
      createArticlePageNodes(postFixture),
    );
    const article = findNode(graph, "BlogPosting");
    const webPage = findNode(graph, "WebPage");
    const blog = findNode(graph, "Blog");
    const breadcrumb = findNode(graph, "BreadcrumbList");
    const articleUrl = `${SITE_URL}${blogPostPath(postFixture.slug)}`;

    expect(article["@id"]).toBe(`${articleUrl}#article`);
    expect(webPage["@id"]).toBe(`${articleUrl}#webpage`);
    expect(article["mainEntityOfPage"]).toEqual({
      "@type": "WebPage",
      "@id": `${articleUrl}#webpage`,
    });
    expect(webPage["mainEntity"]).toEqual({
      "@id": `${articleUrl}#article`,
    });
    expect(webPage["breadcrumb"]).toEqual({
      "@id": breadcrumb["@id"],
    });
    expect(article["isPartOf"]).toEqual({ "@id": blog["@id"] });
    expect(blog["blogPost"]).toBeUndefined();
    expectReferencesResolve(graph);
  });

  it("uses real authors, dates, category and featured image", () => {
    const graph = createJsonLdGraph(
      createArticlePageNodes(postFixture),
    );
    const article = findNode(graph, "BlogPosting");
    const author = asNode(article["author"]);

    expect(author?.["@type"]).toBe("Person");
    expect(typeof author?.["name"]).toBe("string");
    expect(author?.["name"]).toBe("علیرضا شهبازیان");

    expect(article["datePublished"]).toBe(
      "2026-08-08T07:41:11.000Z",
    );
    expect(article["dateModified"]).toBe(
      "2026-11-01T12:37:15.403Z",
    );
    expect(article["articleSection"]).toBe(
      "تیشرت و پولوشرت زنانه و مردانه",
    );

    const images = list(article["image"]);
    expect(images).toEqual([
      "https://api.adagiostyle.ir/media/posts/2026/10/TV-girl.jpg",
    ]);
    expect(JSON.stringify(article)).not.toContain("/seo/og/");
    expect(article).not.toHaveProperty("aggregateRating");
    expect(article).not.toHaveProperty("review");
  });

  it("does not invent dateModified when the backend has no updated date", () => {
    const graph = createJsonLdGraph(
      createArticlePageNodes({
        ...postFixture,
        updated_at: null,
      }),
    );
    const article = findNode(graph, "BlogPosting");

    expect(article["datePublished"]).toBe(
      "2026-08-08T07:41:11.000Z",
    );
    expect(article["dateModified"]).toBeUndefined();
  });

  it("adds no unsupported rich-result schemas", () => {
    const graph = createJsonLdGraph(
      createArticlePageNodes(postFixture),
    );
    const types = graph["@graph"].map((node) => node["@type"]);

    expect(types).not.toContain("FAQPage");
    expect(types).not.toContain("HowTo");
    expect(types).not.toContain("Review");
  });
});

describe("product schema", () => {
  it("builds a ProductGroup with one Product and Offer per real variant", () => {
    const graph = createJsonLdGraph(
      createProductPageNodes(productFixture),
    );
    const productGroup = findNode(graph, "ProductGroup");
    const webPage = findNode(graph, "WebPage");
    const breadcrumb = findNode(graph, "BreadcrumbList");
    const productUrl = `${SITE_URL}/products/${productFixture.slug}`;
    const groupId = `${productUrl}#product-group`;

    expect(productGroup["@id"]).toBe(groupId);
    expect(productGroup["name"]).toBe(productFixture.title);
    expect(productGroup["productGroupID"]).toBe(
      String(productFixture.id),
    );
    expect(productGroup["variesBy"]).toBe(
      "https://schema.org/size",
    );
    expect(productGroup["category"]).toBe(
      productFixture.category.title,
    );
    expect(asNode(productGroup["brand"])?.["name"]).toBe("ADAGIO");
    expect(list(productGroup["image"])).toHaveLength(2);

    expect(webPage["mainEntity"]).toEqual({ "@id": groupId });
    expect(webPage["breadcrumb"]).toEqual({
      "@id": breadcrumb["@id"],
    });
    expect(breadcrumb["@id"]).toBe(
      `${productUrl}#breadcrumb`,
    );

    const variantRefs = list(productGroup["hasVariant"]);
    expect(variantRefs).toHaveLength(2);
    const variantIds = variantRefs.map((ref) =>
      String(asNode(ref)?.["@id"]),
    );

    for (const variantId of variantIds) {
      const variant = findNodeById(graph, variantId);
      expect(variant["@type"]).toBe("Product");
      expect(variant["isVariantOf"]).toEqual({ "@id": groupId });
      expect(typeof variant["sku"]).toBe("string");
      expect(asNode(variant["offers"])?.["@type"]).toBe("Offer");
    }

    expect(new Set(
      variantIds.map(
        (id) => findNodeById(graph, id)["sku"],
      ),
    ).size).toBe(2);

    expect(JSON.stringify(productGroup)).not.toContain(
      "inactive-sku",
    );
    expect(graph["@graph"].map((node) => node["@type"])).not.toContain(
      "AggregateOffer",
    );
    expect(productGroup).not.toHaveProperty("aggregateRating");
    expect(productGroup).not.toHaveProperty("review");
    expectReferencesResolve(graph);
  });

  it("uses actual Toman → IRR prices and stock-specific availability", () => {
    const graph = createJsonLdGraph(
      createProductPageNodes(productFixture),
    );
    const productGroup = findNode(graph, "ProductGroup");
    const variantRefs = list(productGroup["hasVariant"]);
    const xl = findNodeById(
      graph,
      String(asNode(variantRefs[0])?.["@id"]),
    );
    const l = findNodeById(
      graph,
      String(asNode(variantRefs[1])?.["@id"]),
    );
    const xlOffer = asNode(xl["offers"]);
    const lOffer = asNode(l["offers"]);

    expect(xl["sku"]).toBe("1-4-2E2139");
    expect(xlOffer?.["priceCurrency"]).toBe("IRR");
    expect(xlOffer?.["price"]).toBe(15_400_000);
    expect(lOffer?.["price"]).toBe(12_300_000);
    expect(xlOffer?.["availability"]).toBe(
      "https://schema.org/InStock",
    );
    expect(lOffer?.["availability"]).toBe(
      "https://schema.org/OutOfStock",
    );
    expect(xlOffer?.["itemCondition"]).toBe(
      "https://schema.org/NewCondition",
    );
    expect(xlOffer?.["seller"]).toEqual({
      "@id": `${SITE_URL}/#organization`,
    });
  });

  it("uses a plain Product when only one real variant exists", () => {
    const singleVariantProduct = {
      ...productFixture,
      variants: productFixture.variants.filter(
        (variant) => variant.sku === "1-4-2E2139",
      ),
    };
    const graph = createJsonLdGraph(
      createProductPageNodes(singleVariantProduct),
    );
    const types = graph["@graph"].map((node) => node["@type"]);
    const product = findNode(graph, "Product");
    const webPage = findNode(graph, "WebPage");

    expect(types).not.toContain("ProductGroup");
    expect(product["@id"]).toBe(
      `${SITE_URL}/products/${productFixture.slug}#product`,
    );
    expect(product["sku"]).toBe("1-4-2E2139");
    expect(asNode(product["offers"])?.["price"]).toBe(
      15_400_000,
    );
    expect(webPage["mainEntity"]).toEqual({
      "@id": product["@id"],
    });
  });

  it("creates a Product without offers when no variant is purchasable", () => {
    const soldOutProduct = {
      ...productFixture,
      variants: productFixture.variants.map((variant) => ({
        ...variant,
        is_active: false,
      })),
    };
    const graph = createJsonLdGraph(
      createProductPageNodes(soldOutProduct),
    );
    const product = findNode(graph, "Product");

    expect(product["@id"]).toBe(
      `${SITE_URL}/products/${productFixture.slug}#product`,
    );
    expect(product["offers"]).toBeUndefined();
    expect(graph["@graph"].map((node) => node["@type"])).not.toContain(
      "ProductGroup",
    );
  });
});
