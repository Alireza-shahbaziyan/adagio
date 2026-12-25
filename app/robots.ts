import type { MetadataRoute } from "next";

import { LOCALES } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/routing";
import { SITE_URL } from "@/lib/seo/site";

const PRIVATE_PATHS = ["/login", "/profile", "/cart", "/wishlist", "/orders"];

export default function robots(): MetadataRoute.Robots {
  const disallow = [
    "/api/",
    ...LOCALES.flatMap((locale) =>
      PRIVATE_PATHS.map((path) => localizedPath(locale, path)),
    ),
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: Array.from(new Set(disallow)),
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
