import { getAuthorAvatar, getAuthorName, getPostCategoryLabel } from "@/lib/blog";
import { BRAND } from "@/lib/brand";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import type { Post, PostDetail } from "@/types/posts";
import type { Product } from "@/types/singleProduct";
import { toGregorianIso } from "./dates";
import {
  absoluteAssetUrl,
  ABOUT_PATH,
  BLOG_PATH,
  blogPostPath,
  categoryPath,
  HOME_PATH,
  localizedUrl,
  LOGO_ID,
  LOGO_PATH,
  ORGANIZATION_ID,
  productPath,
  PRODUCTS_PATH,
  SITE_DESCRIPTION,
  SITE_INSTAGRAM_URL,
  SITE_NAME,
  SITE_NAME_FA,
  SITE_URL,
  WEBSITE_ID,
} from "./site";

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

export interface ItemListPageInput {
  name: string;
  description?: string | null;
  path: string;
  locale?: Locale;
  items: Array<{ name: string; path: string }>;
  breadcrumbId?: string;
}

const SCHEMA_CONTEXT = "https://schema.org";
const LOGO_URL = absoluteAssetUrl(LOGO_PATH) ?? `${SITE_URL}${LOGO_PATH}`;

export const ORGANIZATION_NODE: JsonLdNode = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  alternateName: SITE_NAME_FA,
  url: `${SITE_URL}/`,
  description: SITE_DESCRIPTION,
  logo: {
    "@type": "ImageObject",
    "@id": LOGO_ID,
    url: LOGO_URL,
    contentUrl: LOGO_URL,
    caption: SITE_NAME,
  },
  image: LOGO_URL,
  sameAs: [SITE_INSTAGRAM_URL],
};

export const WEBSITE_NODE: JsonLdNode = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  alternateName: SITE_NAME_FA,
  description: SITE_DESCRIPTION,
  inLanguage: ["fa", "en", "ar", "ru"],
  publisher: { "@id": ORGANIZATION_ID },
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${localizedUrl("fa", PRODUCTS_PATH)}?search={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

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

  return { "@context": SCHEMA_CONTEXT, "@graph": graph };
}

function getNodeId(node: JsonLdNode): string | null {
  const id = node["@id"];
  return typeof id === "string" ? id : null;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export function createHomePageNode(locale: Locale = "fa"): JsonLdNode {
  const messages = getMessages(locale);
  const url = localizedUrl(locale, HOME_PATH);
  // The bare origin gets the trailing slash form so its fragment matches the
  // site-wide `/#…` node id convention (ORGANIZATION_ID, WEBSITE_ID).
  const webPageId = `${url === SITE_URL ? `${url}/` : url}#webpage`;
  const heroImage = absoluteAssetUrl(BRAND.heroImagePath);

  return {
    "@type": "WebPage",
    "@id": webPageId,
    url,
    name: messages.brandName,
    description: messages.whHeroDescription,
    inLanguage: locale,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
    ...(heroImage
      ? { primaryImageOfPage: { "@type": "ImageObject", url: heroImage } }
      : {}),
  };
}

export function createFaqPageNode(
  locale: Locale,
  entries: FaqEntry[],
): JsonLdNode {
  const url = `${localizedUrl(locale, HOME_PATH)}#faq`;

  return {
    "@type": "FAQPage",
    "@id": url,
    url,
    inLanguage: locale,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: entries.map(
      (entry): JsonLdNode => ({
        "@type": "Question",
        name: entry.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: entry.answer,
        },
      }),
    ),
  };
}

export function createBreadcrumbNode(
  entries: BreadcrumbEntry[],
  locale: Locale = "fa",
): JsonLdNode {
  const cleaned = entries
    .map((entry) => ({ name: entry.name.trim(), path: entry.path }))
    .filter((entry) => entry.name.length > 0);

  const last = cleaned[cleaned.length - 1];
  const breadcrumbId = last
    ? `${localizedUrl(locale, last.path)}#breadcrumb`
    : `${localizedUrl(locale, HOME_PATH)}#breadcrumb`;

  return {
    "@type": "BreadcrumbList",
    "@id": breadcrumbId,
    itemListElement: cleaned.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: localizedUrl(locale, entry.path),
    })),
  };
}

export function createItemListPageNode({
  name,
  description,
  path,
  locale = "fa",
  items,
  breadcrumbId,
}: ItemListPageInput): JsonLdNode {
  const url = localizedUrl(locale, path);
  const itemListId = `${url}#itemlist`;

  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    ...(description ? { description } : {}),
    inLanguage: locale,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
    ...(breadcrumbId ? { breadcrumb: { "@id": breadcrumbId } } : {}),
    ...(items.length > 0
      ? {
          mainEntity: {
            "@type": "ItemList",
            "@id": itemListId,
            numberOfItems: items.length,
            itemListElement: items.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.name,
              url: localizedUrl(locale, item.path),
            })),
          },
        }
      : {}),
  };
}

export function createAboutPageNodes(locale: Locale = "fa"): JsonLdNode[] {
  const messages = getMessages(locale);
  const url = localizedUrl(locale, ABOUT_PATH);
  const breadcrumb = createBreadcrumbNode(
    [
      { name: messages.home, path: "/" },
      { name: messages.about, path: ABOUT_PATH },
    ],
    locale,
  );

  return [
    {
      "@type": "AboutPage",
      "@id": `${url}#webpage`,
      url,
      name: `${messages.aboutTitle} | ${SITE_NAME}`,
      inLanguage: locale,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORGANIZATION_ID },
      breadcrumb: { "@id": String(breadcrumb["@id"] ?? "") },
    },
    breadcrumb,
  ];
}

function postUrl(post: Pick<Post, "slug">, locale: Locale): string {
  return localizedUrl(locale, blogPostPath(post.slug));
}

function articleNode(
  post: PostDetail,
  locale: Locale,
  blogId: string,
): JsonLdNode {
  const url = postUrl(post, locale);
  const authorName = getAuthorName(post.author) || SITE_NAME;
  const authorAvatar = absoluteAssetUrl(getAuthorAvatar(post.author));
  const categoryLabel = getPostCategoryLabel(post);
  const image = absoluteAssetUrl(post.featured_image);
  const published = toGregorianIso(post.published_at);
  const modified = toGregorianIso(post.updated_at);

  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    ...(post.excerpt ? { description: post.excerpt } : {}),
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": `${url}#webpage` },
    inLanguage: post.language ?? locale,
    isPartOf: { "@id": blogId },
    author: {
      "@type": "Person",
      name: authorName,
      ...(authorAvatar ? { image: authorAvatar } : {}),
    },
    publisher: { "@id": ORGANIZATION_ID },
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
    ...(image ? { image: [image] } : {}),
    ...(categoryLabel ? { articleSection: categoryLabel } : {}),
  };
}

export function createBlogListingNodes(
  posts: Post[],
  locale: Locale = "fa",
): JsonLdNode[] {
  const messages = getMessages(locale);
  const blogUrl = localizedUrl(locale, BLOG_PATH);
  const blogId = `${blogUrl}#blog`;
  const itemListId = `${blogUrl}#itemlist`;
  const breadcrumb = createBreadcrumbNode(
    [
      { name: messages.home, path: "/" },
      { name: messages.blog, path: BLOG_PATH },
    ],
    locale,
  );

  const nodes: JsonLdNode[] = [
    {
      "@type": "CollectionPage",
      "@id": `${blogUrl}#webpage`,
      url: blogUrl,
      name: messages.blogTitle,
      description: messages.blogDescription,
      inLanguage: locale,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORGANIZATION_ID },
      breadcrumb: { "@id": String(breadcrumb["@id"] ?? "") },
      mainEntity: { "@id": blogId },
    },
    {
      "@type": "Blog",
      "@id": blogId,
      url: blogUrl,
      name: messages.blogTitle,
      description: messages.blogDescription,
      inLanguage: locale,
      publisher: { "@id": ORGANIZATION_ID },
      blogPost: posts.map((post) => ({ "@id": `${postUrl(post, locale)}#article` })),
      ...(posts.length > 0 ? { mainEntity: { "@id": itemListId } } : {}),
    },
    breadcrumb,
  ];

  if (posts.length > 0) {
    nodes.push({
      "@type": "ItemList",
      "@id": itemListId,
      numberOfItems: posts.length,
      itemListElement: posts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: postUrl(post, locale),
        item: { "@id": `${postUrl(post, locale)}#article` },
      })),
    });
  }

  for (const post of posts) {
    nodes.push({
      "@type": "BlogPosting",
      "@id": `${postUrl(post, locale)}#article`,
      headline: post.title,
      url: postUrl(post, locale),
      inLanguage: locale,
      isPartOf: { "@id": blogId },
      author: {
        "@type": "Person",
        name: getAuthorName(post.author) || SITE_NAME,
      },
      publisher: { "@id": ORGANIZATION_ID },
      ...(toGregorianIso(post.published_at)
        ? { datePublished: toGregorianIso(post.published_at) }
        : {}),
      ...(absoluteAssetUrl(post.featured_image)
        ? { image: [absoluteAssetUrl(post.featured_image)] }
        : {}),
    });
  }

  return nodes;
}

export function createArticlePageNodes(
  post: PostDetail,
  locale: Locale = "fa",
): JsonLdNode[] {
  const messages = getMessages(locale);
  const url = postUrl(post, locale);
  const blogUrl = localizedUrl(locale, BLOG_PATH);
  const blogId = `${blogUrl}#blog`;
  const breadcrumb = createBreadcrumbNode(
    [
      { name: messages.home, path: "/" },
      { name: messages.blog, path: BLOG_PATH },
      { name: post.title, path: blogPostPath(post.slug) },
    ],
    locale,
  );

  return [
    articleNode(post, locale, blogId),
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: post.title,
      inLanguage: post.language ?? locale,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": String(breadcrumb["@id"] ?? "") },
      mainEntity: { "@id": `${url}#article` },
    },
    {
      "@type": "Blog",
      "@id": blogId,
      url: blogUrl,
      name: messages.blogTitle,
      inLanguage: locale,
      publisher: { "@id": ORGANIZATION_ID },
    },
    breadcrumb,
  ];
}

function getProductImages(product: Product): string[] {
  return product.images
    .map((image) => absoluteAssetUrl(image.image))
    .filter((image): image is string => Boolean(image));
}

function variantNodeId(productUrl: string, sku: string): string {
  return `${productUrl}#variant-${encodeURIComponent(sku)}`;
}

export function createProductPageNodes(
  product: Product,
  locale: Locale = "fa",
): JsonLdNode[] {
  const messages = getMessages(locale);
  const productUrl = localizedUrl(locale, productPath(product.slug));
  const images = getProductImages(product);
  const activeVariants = product.variants.filter(
    (variant) => variant.is_active && Boolean(variant.sku?.trim()),
  );

  const breadcrumbEntries: BreadcrumbEntry[] = [
    { name: messages.home, path: "/" },
    { name: messages.products, path: PRODUCTS_PATH },
  ];
  if (product.category?.slug && product.category.title) {
    breadcrumbEntries.push({
      name: product.category.title,
      path: categoryPath(product.category.slug),
    });
  }
  breadcrumbEntries.push({ name: product.title, path: productPath(product.slug) });
  const breadcrumb = createBreadcrumbNode(breadcrumbEntries, locale);

  const nodes: JsonLdNode[] = [];
  let mainEntityId: string;

  if (activeVariants.length > 1) {
    const groupId = `${productUrl}#product-group`;
    mainEntityId = groupId;
    nodes.push({
      "@type": "ProductGroup",
      "@id": groupId,
      name: product.title,
      ...(product.description?.trim() ? { description: product.description.trim() } : {}),
      url: productUrl,
      productGroupID: String(product.id),
      // Variants are modeled around the backend's size axis.
      variesBy: "https://schema.org/size",
      brand: { "@type": "Brand", name: SITE_NAME },
      ...(product.category?.title ? { category: product.category.title } : {}),
      ...(images.length > 0 ? { image: images } : {}),
      hasVariant: activeVariants.map((variant) => ({
        "@id": variantNodeId(productUrl, variant.sku),
      })),
    });

    for (const variant of activeVariants) {
      nodes.push({
        "@type": "Product",
        "@id": variantNodeId(productUrl, variant.sku),
        name: variant.size_name ? `${product.title} - ${variant.size_name}` : product.title,
        sku: variant.sku,
        url: productUrl,
        isVariantOf: { "@id": groupId },
      });
    }
  } else {
    mainEntityId = `${productUrl}#product`;
    const variant = activeVariants[0];
    nodes.push({
      "@type": "Product",
      "@id": mainEntityId,
      name: product.title,
      ...(product.description?.trim() ? { description: product.description.trim() } : {}),
      url: productUrl,
      brand: { "@type": "Brand", name: SITE_NAME },
      ...(variant ? { sku: variant.sku } : {}),
      ...(product.category?.title ? { category: product.category.title } : {}),
      ...(images.length > 0 ? { image: images } : {}),
      // No `offers` are emitted: the backend contract does not establish a
      // currency code/symbol, so price structured data would be fabricated.
    });
  }

  nodes.push(
    {
      "@type": "WebPage",
      "@id": `${productUrl}#webpage`,
      url: productUrl,
      name: product.title,
      description: product.short_description || product.description || product.title,
      inLanguage: locale,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": String(breadcrumb["@id"] ?? "") },
      mainEntity: { "@id": mainEntityId },
    },
    breadcrumb,
  );

  return nodes;
}
