import {
  getAuthorAvatar,
  getAuthorName,
  getPostCategoryLabel,
} from "@/lib/blog";
import type { Post, PostDetail } from "@/types/posts";
import type { Product } from "@/types/singleProduct";
import {
  absoluteAssetUrl,
  ABOUT_PATH,
  BLOG_PATH,
  blogPostPath,
  canonicalUrl,
  categoryPath,
  collectionPath,
  LOGO_ID,
  LOGO_PATH,
  ORGANIZATION_ID,
  productPath,
  SITE_DESCRIPTION,
  SITE_LANGUAGE,
  SITE_NAME,
  SITE_NAME_FA,
  SITE_URL,
  SOCIAL_PROFILE_URLS,
  STORE_PATH,
  WEBSITE_ID,
} from "./site";
import { toGregorianIso } from "./dates";

export type JsonLdPrimitive = string | number | boolean | null;
export type JsonLdValue = JsonLdPrimitive | JsonLdNode | JsonLdValue[];
export type JsonLdNode = {
  readonly [key: string]: JsonLdValue | undefined;
};

export interface JsonLdGraph {
  readonly "@context": "https://schema.org";
  readonly "@graph": JsonLdNode[];
}

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export interface CollectionPageInput {
  name: string;
  description?: string | null;
  path: string;
  items: Array<{ name: string; path: string }>;
  breadcrumbId?: string;
}

const SCHEMA_CONTEXT = "https://schema.org";
/**
 * Backend product prices are Toman, verified from the real payload:
 * the storefront formats the same values with `تومان` and the backend's own
 * JSON-LD declares `priceCurrency: "IRT"`. Schema.org/Google require ISO 4217,
 * and Iran's ISO currency code is IRR (Rial). 1 Toman = 10 Rial.
 */
const IRR_PER_TOMAN = 10;
const PRODUCT_PRICE_CURRENCY = "IRR";

const BLOG_ENTITY_ID = `${canonicalUrl(BLOG_PATH)}#blog`;
const BLOG_NAME = "مجله آداجیو";
const BLOG_DESCRIPTION =
  "مجله آداجیو درباره موسیقی، هنر، فرهنگ پاپ، استایل و داستان محصولات.";

const SITE_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress:
    "استان اصفهان، شاهین‌شهر، بلوار فردوسی، شرقی ۳، بن‌بست جنوبی ۵، مجتمع نیلوفر، واحد ۱، پلاک ۷۶",
  addressLocality: "شاهین‌شهر",
  addressRegion: "اصفهان",
  addressCountry: "IR",
} as const;

const LOGO_URL = absoluteAssetUrl(LOGO_PATH) ?? `${SITE_URL}${LOGO_PATH}`;

export const ORGANIZATION_NODE: JsonLdNode = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  alternateName: SITE_NAME_FA,
  url: canonicalUrl("/"),
  description: SITE_DESCRIPTION,
  logo: {
    "@type": "ImageObject",
    "@id": LOGO_ID,
    url: LOGO_URL,
    contentUrl: LOGO_URL,
    width: 300,
    height: 300,
    caption: SITE_NAME,
  },
  image: LOGO_URL,
  email: "info@adagiostyle.ir",
  telephone: "+989059085230",
  sameAs: [...SOCIAL_PROFILE_URLS],
  address: SITE_ADDRESS,
};

export const WEBSITE_NODE: JsonLdNode = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: canonicalUrl("/"),
  name: SITE_NAME,
  alternateName: SITE_NAME_FA,
  description: SITE_DESCRIPTION,
  inLanguage: SITE_LANGUAGE,
  publisher: { "@id": ORGANIZATION_ID },
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${canonicalUrl(STORE_PATH)}?search={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

/**
 * Builds one self-contained graph per page. The organization and website are
 * always present exactly once, and duplicate node ids are removed.
 */
export function createJsonLdGraph(nodes: JsonLdNode[]): JsonLdGraph {
  const allNodes = [ORGANIZATION_NODE, WEBSITE_NODE, ...nodes];
  const seenIds = new Set<string>();
  const graph: JsonLdNode[] = [];

  for (const node of allNodes) {
    const id = getNodeId(node);

    if (id) {
      if (seenIds.has(id)) continue;
      seenIds.add(id);
    }

    graph.push(node);
  }

  return {
    "@context": SCHEMA_CONTEXT,
    "@graph": graph,
  };
}

function getNodeId(node: JsonLdNode): string | null {
  const id = node["@id"];
  return typeof id === "string" ? id : null;
}

function requireNodeId(node: JsonLdNode): string {
  const id = getNodeId(node);
  if (!id) throw new Error("JSON-LD node is missing an @id");
  return id;
}

function personId(name: string): string {
  return `${canonicalUrl(ABOUT_PATH)}#author-${encodeURIComponent(name)}`;
}

export function createPersonNode(
  name: string,
  avatar?: string | null,
): JsonLdNode {
  const personName = name.trim();
  const image = absoluteAssetUrl(avatar);

  return {
    "@type": "Person",
    "@id": personId(personName),
    name: personName,
    url: canonicalUrl(ABOUT_PATH),
    ...(image ? { image } : {}),
    worksFor: { "@id": ORGANIZATION_ID },
  };
}

export function createBreadcrumbNode(
  entries: BreadcrumbEntry[],
): JsonLdNode {
  const cleaned = entries
    .map((entry) => ({
      name: entry.name.trim(),
      path: entry.path,
    }))
    .filter((entry) => entry.name.length > 0);

  const last = cleaned[cleaned.length - 1];
  const breadcrumbId = last
    ? `${canonicalUrl(last.path)}#breadcrumb`
    : `${canonicalUrl("/")}#breadcrumb`;

  return {
    "@type": "BreadcrumbList",
    "@id": breadcrumbId,
    itemListElement: cleaned.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: canonicalUrl(entry.path),
    })),
  };
}

export function toIrr(priceInToman: number): number {
  return Math.round(priceInToman * IRR_PER_TOMAN);
}

function isUsablePrice(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function getProductImages(product: Product): string[] {
  return product.images
    .map((image) => absoluteAssetUrl(image.image))
    .filter((image): image is string => Boolean(image));
}

function getActiveVariants(product: Product) {
  return product.variants.filter(
    (variant) =>
      variant.is_active &&
      isUsablePrice(variant.price) &&
      Number.isFinite(variant.stock) &&
      Boolean(variant.sku?.trim()),
  );
}

function variantNodeId(
  productUrl: string,
  variant: Product["variants"][number],
): string {
  return `${productUrl}#variant-${encodeURIComponent(variant.sku)}`;
}

function createVariantOffer(
  productUrl: string,
  variant: Product["variants"][number],
): JsonLdNode {
  return {
    "@type": "Offer",
    "@id": `${variantNodeId(productUrl, variant)}#offer`,
    url: productUrl,
    priceCurrency: PRODUCT_PRICE_CURRENCY,
    price: toIrr(variant.price),
    availability:
      variant.stock > 0
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@id": ORGANIZATION_ID },
  };
}

function createVariantNode(
  product: Product,
  variant: Product["variants"][number],
  productUrl: string,
  groupId: string,
  images: string[],
): JsonLdNode {
  return {
    "@type": "Product",
    "@id": variantNodeId(productUrl, variant),
    name: `${product.title} - ${variant.size_name}`,
    sku: variant.sku,
    url: productUrl,
    ...(variant.size_name ? { size: variant.size_name } : {}),
    isVariantOf: { "@id": groupId },
    ...(images.length > 0 ? { image: images } : {}),
    offers: createVariantOffer(productUrl, variant),
  };
}

function createProductGroupNode(
  product: Product,
  variants: Array<Product["variants"][number]>,
  productUrl: string,
  images: string[],
): JsonLdNode {
  const groupId = `${productUrl}#product-group`;
  const variantRefs = variants.map((variant) => ({
    "@id": variantNodeId(productUrl, variant),
  }));

  return {
    "@type": "ProductGroup",
    "@id": groupId,
    name: product.title,
    ...(product.description?.trim()
      ? { description: product.description.trim() }
      : {}),
    url: productUrl,
    productGroupID: String(product.id),
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    variesBy: "https://schema.org/size",
    ...(variantRefs.length > 0
      ? { hasVariant: variantRefs }
      : {}),
    ...(images.length > 0 ? { image: images } : {}),
    ...(product.category?.title
      ? { category: product.category.title }
      : {}),
  };
}

function createSingleProductNode(
  product: Product,
  variant: Product["variants"][number] | undefined,
  productUrl: string,
  images: string[],
): JsonLdNode {
  return {
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.title,
    ...(product.description?.trim()
      ? { description: product.description.trim() }
      : {}),
    url: productUrl,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    ...(product.category?.title
      ? { category: product.category.title }
      : {}),
    ...(images.length > 0 ? { image: images } : {}),
    ...(variant?.sku ? { sku: variant.sku } : {}),
    ...(variant?.size_name ? { size: variant.size_name } : {}),
    ...(variant
      ? { offers: createVariantOffer(productUrl, variant) }
      : {}),
  };
}

export function createProductBreadcrumb(
  product: Product,
): BreadcrumbEntry[] {
  const entries: BreadcrumbEntry[] = [
    { name: "خانه", path: "/" },
    { name: "فروشگاه", path: STORE_PATH },
  ];

  if (product.category?.slug) {
    entries.push({
      name: product.category.title || product.category.slug,
      path: categoryPath(product.category.slug),
    });
  } else if (product.collections[0]?.slug) {
    entries.push({
      name:
        product.collections[0].title ||
        product.collections[0].slug,
      path: collectionPath(product.collections[0].slug),
    });
  }

  entries.push({
    name: product.title,
    path: productPath(product.slug),
  });

  return entries;
}

export function createProductPageNodes(
  product: Product,
): JsonLdNode[] {
  const productUrl = canonicalUrl(productPath(product.slug));
  const images = getProductImages(product);
  const variants = getActiveVariants(product);
  const breadcrumb = createBreadcrumbNode(
    createProductBreadcrumb(product),
  );
  const breadcrumbId = requireNodeId(breadcrumb);

  let primaryEntityId: string;
  let productNodes: JsonLdNode[];

  if (variants.length > 1) {
    const groupId = `${productUrl}#product-group`;
    const group = createProductGroupNode(
      product,
      variants,
      productUrl,
      images,
    );
    const variantNodes = variants.map((variant) =>
      createVariantNode(
        product,
        variant,
        productUrl,
        groupId,
        images,
      ),
    );

    primaryEntityId = groupId;
    productNodes = [group, ...variantNodes];
  } else {
    const single = createSingleProductNode(
      product,
      variants[0],
      productUrl,
      images,
    );
    primaryEntityId = requireNodeId(single);
    productNodes = [single];
  }

  const description =
    product.short_description?.trim() ||
    product.description?.trim() ||
    product.title;

  const webPage: JsonLdNode = {
    "@type": "WebPage",
    "@id": `${productUrl}#webpage`,
    url: productUrl,
    name: product.title,
    description,
    inLanguage: SITE_LANGUAGE,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    breadcrumb: { "@id": breadcrumbId },
    mainEntity: { "@id": primaryEntityId },
    ...(images[0]
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: images[0],
          },
        }
      : {}),
  };

  return [breadcrumb, webPage, ...productNodes];
}

export function createCollectionPageNode({
  name,
  description,
  path,
  items,
  breadcrumbId,
}: CollectionPageInput): JsonLdNode {
  const pageUrl = canonicalUrl(path);

  return {
    "@type": "CollectionPage",
    "@id": `${pageUrl}#collection`,
    url: pageUrl,
    name,
    ...(description?.trim()
      ? { description: description.trim() }
      : {}),
    inLanguage: SITE_LANGUAGE,
    isPartOf: { "@id": WEBSITE_ID },
    ...(breadcrumbId ? { breadcrumb: { "@id": breadcrumbId } } : {}),
    mainEntity: {
      "@type": "ItemList",
      "@id": `${pageUrl}#itemlist`,
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: canonicalUrl(item.path),
      })),
    },
  };
}

type BlogPostingSource = Post & {
  updated_at?: string | null;
  meta_tag?: PostDetail["meta_tag"] | null;
  json_ld?: Record<string, unknown> | null;
};

function createBlogPostingNode(
  post: BlogPostingSource,
  blogId: string,
  webPageId?: string,
): JsonLdNode {
  const url = canonicalUrl(blogPostPath(post.slug));
  const image =
    absoluteAssetUrl(post.featured_image) ??
    absoluteAssetUrl(post.meta_tag?.og_image);
  const datePublished = toGregorianIso(post.published_at);
  const dateModified = toGregorianIso(post.updated_at);
  const authorName = getAuthorName(post.author);
  const authorAvatar = getAuthorAvatar(post.author);
  const category = getPostCategoryLabel(post);

  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    ...(post.excerpt?.trim()
      ? { description: post.excerpt.trim() }
      : {}),
    url,
    ...(image ? { image: [image] } : {}),
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
    ...(authorName
      ? { author: createPersonNode(authorName, authorAvatar) }
      : {}),
    publisher: { "@id": ORGANIZATION_ID },
    ...(category ? { articleSection: category } : {}),
    inLanguage: SITE_LANGUAGE,
    ...(webPageId
      ? {
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": webPageId,
          },
        }
      : {}),
    isPartOf: { "@id": blogId },
  };
}

export function createBlogNode(
  posts: Post[] = [],
  itemListId?: string,
): JsonLdNode {
  const blogUrl = canonicalUrl(BLOG_PATH);
  const blogPostRefs = posts.map((post) => ({
    "@id": `${canonicalUrl(blogPostPath(post.slug))}#article`,
  }));

  return {
    "@type": "Blog",
    "@id": BLOG_ENTITY_ID,
    url: blogUrl,
    name: BLOG_NAME,
    description: BLOG_DESCRIPTION,
    inLanguage: SITE_LANGUAGE,
    publisher: { "@id": ORGANIZATION_ID },
    isPartOf: { "@id": WEBSITE_ID },
    ...(itemListId ? { mainEntity: { "@id": itemListId } } : {}),
    ...(blogPostRefs.length > 0
      ? { blogPost: blogPostRefs }
      : {}),
  };
}

export function createBlogListingNodes(
  posts: Post[],
): JsonLdNode[] {
  const blogUrl = canonicalUrl(BLOG_PATH);
  const itemListId = `${blogUrl}#itemlist`;
  const articleNodes = posts.map((post) =>
    createBlogPostingNode(post, BLOG_ENTITY_ID),
  );
  const blog = createBlogNode(
    posts,
    posts.length > 0 ? itemListId : undefined,
  );
  const breadcrumb = createBreadcrumbNode([
    { name: "خانه", path: "/" },
    { name: "مجله آداجیو", path: BLOG_PATH },
  ]);
  const breadcrumbId = requireNodeId(breadcrumb);

  const collectionPage: JsonLdNode = {
    "@type": "CollectionPage",
    "@id": `${blogUrl}#webpage`,
    url: blogUrl,
    name: BLOG_NAME,
    description: BLOG_DESCRIPTION,
    inLanguage: SITE_LANGUAGE,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    breadcrumb: { "@id": breadcrumbId },
    mainEntity: { "@id": BLOG_ENTITY_ID },
  };

  const itemList: JsonLdNode | null =
    articleNodes.length > 0
      ? {
          "@type": "ItemList",
          "@id": itemListId,
          numberOfItems: articleNodes.length,
          itemListElement: articleNodes.map((article, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: { "@id": requireNodeId(article) },
          })),
        }
      : null;

  return [
    breadcrumb,
    collectionPage,
    blog,
    ...(itemList ? [itemList] : []),
    ...articleNodes,
  ];
}

export function createArticlePageNodes(
  post: PostDetail,
): JsonLdNode[] {
  const articleUrl = canonicalUrl(blogPostPath(post.slug));
  const articleId = `${articleUrl}#article`;
  const webPageId = `${articleUrl}#webpage`;
  const image =
    absoluteAssetUrl(post.featured_image) ??
    absoluteAssetUrl(post.meta_tag?.og_image);
  const breadcrumb = createBreadcrumbNode([
    { name: "خانه", path: "/" },
    { name: "مجله آداجیو", path: BLOG_PATH },
    { name: post.title, path: blogPostPath(post.slug) },
  ]);
  const breadcrumbId = requireNodeId(breadcrumb);

  const webPage: JsonLdNode = {
    "@type": "WebPage",
    "@id": webPageId,
    url: articleUrl,
    name: post.title,
    ...(post.excerpt?.trim()
      ? { description: post.excerpt.trim() }
      : {}),
    inLanguage: SITE_LANGUAGE,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    breadcrumb: { "@id": breadcrumbId },
    mainEntity: { "@id": articleId },
    ...(image
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: image,
          },
        }
      : {}),
  };

  const blog = createBlogNode();
  const article = createBlogPostingNode(
    post,
    BLOG_ENTITY_ID,
    webPageId,
  );

  return [breadcrumb, webPage, blog, article];
}

export function createHomePageNode(): JsonLdNode {
  const pageUrl = canonicalUrl("/");
  const heroImage = absoluteAssetUrl(
    "/assets/slider/s_1.webp",
  );

  return {
    "@type": "WebPage",
    "@id": `${SITE_URL}/#webpage`,
    url: pageUrl,
    name: "آداجیو | خرید تیشرت موسیقی و طرح‌های مینیمال هنری",
    description: SITE_DESCRIPTION,
    inLanguage: SITE_LANGUAGE,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
    ...(heroImage
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: heroImage,
          },
        }
      : {}),
  };
}

export function createAboutPageNode(): JsonLdNode {
  const pageUrl = canonicalUrl(ABOUT_PATH);
  const breadcrumb = createBreadcrumbNode([
    { name: "خانه", path: "/" },
    { name: "درباره آداجیو", path: ABOUT_PATH },
  ]);
  const breadcrumbId = requireNodeId(breadcrumb);

  return {
    "@type": "AboutPage",
    "@id": `${pageUrl}#about`,
    url: pageUrl,
    name: "درباره آداجیو",
    description:
      "آداجیو برندی الهام‌گرفته از موسیقی، هنر و مینیمالیسم است. تیشرت‌هایی برای کسانی که موسیقی را زندگی می‌کنند.",
    inLanguage: SITE_LANGUAGE,
    isPartOf: { "@id": WEBSITE_ID },
    breadcrumb: { "@id": breadcrumbId },
    mainEntity: { "@id": ORGANIZATION_ID },
  };
}

export function createAboutPageNodes(): JsonLdNode[] {
  return [
    createBreadcrumbNode([
      { name: "خانه", path: "/" },
      { name: "درباره آداجیو", path: ABOUT_PATH },
    ]),
    createAboutPageNode(),
  ];
}
