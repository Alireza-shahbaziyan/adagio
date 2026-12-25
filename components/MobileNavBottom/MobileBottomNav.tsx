"use client";

import { usePathname } from "next/navigation";
import { Heart, Home, LayoutGrid, ShoppingBag, UserRound } from "lucide-react";

import MobileNavLink from "@/components/MobileNavBottom/MobileNavLink";
import { useWishlistCount } from "@/lib/wishlist";
import { useCartItemCount } from "@/lib/cart";
import { stripLocalePrefix } from "@/lib/i18n/routing";
import { useI18n } from "@/lib/i18n/client";

export default function MobileBottomNav() {
  const { t } = useI18n();
  const wishlistCount = useWishlistCount();
  const cartCount = useCartItemCount();
  const pathname = usePathname() || "/";
  const cleanPath = stripLocalePrefix(pathname).pathname.split("?")[0];

  const isActive = (target: string) =>
    target === "/" ? cleanPath === "/" : cleanPath === target || cleanPath.startsWith(`${target}/`);

  return (
    <nav
      aria-label={t("menu")}
      className="fixed inset-x-0 bottom-0 z-[90] flex items-center justify-around border-t border-line-subtle bg-card/95 px-2 pt-2 text-card-foreground backdrop-blur-md md:hidden"
      style={{ paddingBottom: "calc(8px + env(safe-area-inset-bottom))" }}
    >
      <MobileNavLink link="/" icon={Home} labelKey="home" className={isActive("/") ? "text-link" : undefined} />
      <MobileNavLink link="/products" icon={ShoppingBag} labelKey="products" className={isActive("/products") ? "text-link" : undefined} />
      <MobileNavLink link="/categories" icon={LayoutGrid} labelKey="categories" className={isActive("/categories") ? "text-link" : undefined} />
      <MobileNavLink
        link="/wishlist"
        icon={Heart}
        labelKey="wishlist"
        value={wishlistCount > 0 ? String(wishlistCount) : null}
        className={isActive("/wishlist") ? "text-link" : undefined}
      />
      <MobileNavLink
        link="/cart"
        icon={ShoppingBag}
        labelKey="cart"
        value={cartCount > 0 ? String(cartCount) : null}
        className={isActive("/cart") ? "text-link" : undefined}
      />
      <MobileNavLink
        link="/profile"
        icon={UserRound}
        labelKey="profile"
        className={isActive("/profile") ? "text-link" : undefined}
      />
    </nav>
  );
}
