import fs from "node:fs";
import path from "node:path";

import { BRAND } from "@/lib/brand";

export interface HomeAssets {
  hero: string;
  heroIsFallback: boolean;
  logoHeader: string;
  logoHeaderIsFallback: boolean;
  logoFooter: string;
  logoFooterIsFallback: boolean;
  trustIcons: {
    quality: string | null;
    wholesale: string | null;
    shipping: string | null;
    support: string | null;
  };
  /** Local coffee imagery used only when backend editorial media is absent. */
  localCoffeeImages: string[];
}

const HEADER_LOGO_FALLBACK = "/jolfa-coffe/logo/jolfa-blue-avatar-non-bg.png";
const FOOTER_LOGO_FALLBACK =
  "/jolfa-coffe/logo/jolfa-white-for-darkmode-avatar-non-bg.png";

function publicFileExists(publicPath: string): boolean {
  try {
    const relative = publicPath.replace(/^\/+/, "");
    return fs.existsSync(path.join(process.cwd(), "public", relative));
  } catch {
    return false;
  }
}

function resolveSupplied(publicPath: string, fallback: string): {
  path: string;
  isFallback: boolean;
} {
  if (publicFileExists(publicPath)) {
    return { path: publicPath, isFallback: false };
  }
  return { path: fallback, isFallback: true };
}

function optionalPublicFile(publicPath: string): string | null {
  return publicFileExists(publicPath) ? publicPath : null;
}

/**
 * Resolves the supplied Jolfa homepage assets at render/build time.
 * The exact requested PNG paths are always preferred; while a file has not yet
 * been supplied, the existing official Jolfa assets keep the page complete.
 */
export function resolveHomeAssets(): HomeAssets {
  const hero = resolveSupplied("/jolfa-coffe/jolfa-hero.png", BRAND.heroImagePath);
  const logoHeader = resolveSupplied(
    "/jolfa-coffe/jolfa-logo-header.png",
    HEADER_LOGO_FALLBACK,
  );
  const logoFooter = resolveSupplied(
    "/jolfa-coffe/jolfa-logo-footer.png",
    FOOTER_LOGO_FALLBACK,
  );

  return {
    hero: hero.path,
    heroIsFallback: hero.isFallback,
    logoHeader: logoHeader.path,
    logoHeaderIsFallback: logoHeader.isFallback,
    logoFooter: logoFooter.path,
    logoFooterIsFallback: logoFooter.isFallback,
    trustIcons: {
      quality: optionalPublicFile("/jolfa-coffe/icon-quality.png"),
      wholesale: optionalPublicFile("/jolfa-coffe/icon-wholesale.png"),
      shipping: optionalPublicFile("/jolfa-coffe/icon-shipping.png"),
      support: optionalPublicFile("/jolfa-coffe/icon-support.png"),
    },
    localCoffeeImages: [
      BRAND.heroImagePath,
      BRAND.factoryImagePath,
      BRAND.roasteryImagePath,
    ],
  };
}
