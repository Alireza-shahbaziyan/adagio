import type { Metadata } from "next";

import { toGregorianIso } from "./dates";
import {
  absoluteAssetUrl,
  canonicalUrl,
  DEFAULT_OG_IMAGE,
  SITE_LOCALE,
  SITE_NAME,
} from "./site";

export type TwitterCard =
  | "summary"
  | "summary_large_image"
  | "player"
  | "app";

export interface SeoMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string | null;
  modifiedTime?: string | null;
  authors?: string[];
  twitterCard?: TwitterCard;
  robots?: {
    index?: boolean;
    follow?: boolean;
  };
}

function nonEmpty(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function createSeoMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
  twitterCard = "summary_large_image",
  robots,
}: SeoMetadataInput): Metadata {
  const pageTitle = title.trim() || SITE_NAME;
  const pageDescription = description.trim();
  const url = canonicalUrl(path);
  const imageUrl =
    absoluteAssetUrl(image) ?? canonicalUrl(DEFAULT_OG_IMAGE);
  const resolvedAlt =
    nonEmpty(imageAlt) ?? pageTitle;
  const publishedIso = toGregorianIso(publishedTime);
  const modifiedIso = toGregorianIso(modifiedTime);
  const authorNames = (authors ?? [])
    .map((author) => author.trim())
    .filter(Boolean);

  return {
    title: { absolute: pageTitle },
    description: pageDescription,
    alternates: {
      canonical: url,
    },
    robots: {
      index: robots?.index ?? true,
      follow: robots?.follow ?? true,
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      type,
      images: [
        {
          url: imageUrl,
          alt: resolvedAlt,
        },
      ],
      ...(type === "article" && publishedIso
        ? { publishedTime: publishedIso }
        : {}),
      ...(type === "article" && modifiedIso
        ? { modifiedTime: modifiedIso }
        : {}),
      ...(type === "article" && authorNames.length > 0
        ? { authors: authorNames }
        : {}),
    },
    twitter: {
      card: twitterCard,
      title: pageTitle,
      description: pageDescription,
      images: [imageUrl],
    },
  };
}

export function createNoIndexMetadata(
  title: string,
  description = "",
): Metadata {
  return {
    title: { absolute: title },
    description,
    robots: {
      index: false,
      follow: false,
    },
  };
}
