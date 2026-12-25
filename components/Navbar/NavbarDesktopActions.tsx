"use client";

import { Heart, Search, ShoppingBag } from "lucide-react";

import { useI18n } from "@/lib/i18n/client";
import type { User } from "@/types/auth";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { Badge } from "./Badge";
import { NavActionButton, NavActionLink } from "./NavAction";
import { ProfileMenu } from "./ProfileMenu";

interface NavbarDesktopActionsProps {
  variant: "home" | "product" | "default";
  isMember: boolean;
  wishlistCount: number;
  cartCount: number;
  user: User | null;
  isLoading: boolean;
  productWishlisted?: boolean;
  onToggleProductWishlist?: () => void;
  onSearchOpen: () => void;
  onLogout: () => void;
  logoutPending: boolean;
}

export function NavbarDesktopActions({
  user,
  variant,
  wishlistCount,
  cartCount,
  isLoading,
  productWishlisted,
  onToggleProductWishlist,
  onSearchOpen,
  onLogout,
  logoutPending,
}: NavbarDesktopActionsProps) {
  const { t, href } = useI18n();

  return (
    <div className="hidden items-center gap-1 lg:flex">
      <NavActionButton label={t("search")} onClick={onSearchOpen}>
        <Search size={19} aria-hidden="true" />
      </NavActionButton>

      <ThemeToggle />
      <LanguageSwitcher className="mx-1" />

      {variant === "product" ? (
        <NavActionButton
          label={productWishlisted ? t("productWishlistRemoveAria") : t("productWishlistAddAria")}
          aria-pressed={productWishlisted}
          onClick={onToggleProductWishlist}
        >
          <Heart size={19} aria-hidden="true" fill={productWishlisted ? "currentColor" : "none"} />
        </NavActionButton>
      ) : (
        <NavActionLink href={href("/wishlist")} label={t("wishlist")}>
          <Heart size={19} aria-hidden="true" />
          <Badge count={wishlistCount} />
        </NavActionLink>
      )}

      <NavActionLink href={href("/cart")} label={t("cart")}>
        <ShoppingBag size={19} aria-hidden="true" />
        <Badge count={cartCount} />
      </NavActionLink>

      {isLoading ? null : user ? (
        <ProfileMenu
          user={user}
          isLoading={isLoading}
          onLogout={onLogout}
          logoutPending={logoutPending}
        />
      ) : (
        <NavActionLink href={href("/login")} label={t("login")}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6" />
          </svg>
        </NavActionLink>
      )}
    </div>
  );
}
