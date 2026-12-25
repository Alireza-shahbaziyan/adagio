import type { MessageKey } from "@/lib/i18n/messages";

export const NAV_LINKS: ReadonlyArray<{
  href: string;
  labelKey: MessageKey;
}> = [
  { href: "/products", labelKey: "products" },
  { href: "/categories", labelKey: "categories" },
  { href: "/about", labelKey: "about" },
  { href: "/blog", labelKey: "blog" },
  { href: "/contact-me", labelKey: "contact" },
];

export const MOBILE_EXTRA_LINKS: ReadonlyArray<{
  href: string;
  labelKey: MessageKey;
}> = [{ href: "/order-guide", labelKey: "orderGuide" }];
