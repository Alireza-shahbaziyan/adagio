import type { Metadata } from "next";

import { LOCALE_CONFIG, LOCALES, type Locale } from "@/lib/i18n/config";
import { toGregorianIso } from "./dates";
import {
  absoluteAssetUrl,
  buildLanguageAlternates,
  canonicalUrl,
  DEFAULT_OG_IMAGE,
  localizedUrl,
  normalizeCanonicalPath,
  SITE_NAME,
} from "./site";

export type TwitterCard = "summary" | "summary_large_image" | "player" | "app";

export interface SeoMetadataInput {
  title: string;
  description: string;
  path: string;
  locale?: Locale;
  /** Locales that actually have an indexable equivalent of this page. */
  alternatesLocales?: readonly Locale[];
  /** Optional backend canonical path/URL; normalized to the current locale. */
  canonicalPath?: string | null;
  /** Locale of the canonical document when content is only published in one locale. */
  canonicalLocale?: Locale;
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
  locale = "fa",
  alternatesLocales = LOCALES,
  canonicalPath,
  canonicalLocale,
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
  const resolvedPath = normalizeCanonicalPath(canonicalPath ?? path, path);
  const documentLocale = canonicalLocale ?? locale;
  const url = localizedUrl(documentLocale, resolvedPath);
  const imageUrl = absoluteAssetUrl(image) ?? canonicalUrl(DEFAULT_OG_IMAGE);
  const resolvedAlt = nonEmpty(imageAlt) ?? pageTitle;
  const publishedIso = toGregorianIso(publishedTime);
  const modifiedIso = toGregorianIso(modifiedTime);
  const authorNames = (authors ?? []).map((author) => author.trim()).filter(Boolean);
  const languages = buildLanguageAlternates(resolvedPath, alternatesLocales);

  return {
    title: { absolute: pageTitle },
    description: pageDescription,
    alternates: {
      canonical: url,
      ...(Object.keys(languages).length > 0 ? { languages } : {}),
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
      locale: LOCALE_CONFIG[locale].ogLocale,
      type,
      images: [
        {
          url: imageUrl,
          alt: resolvedAlt,
        },
      ],
      ...(type === "article" && publishedIso ? { publishedTime: publishedIso } : {}),
      ...(type === "article" && modifiedIso ? { modifiedTime: modifiedIso } : {}),
      ...(type === "article" && authorNames.length > 0 ? { authors: authorNames } : {}),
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
