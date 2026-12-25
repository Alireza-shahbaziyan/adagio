"use client";

import { Heart, Menu, Search, ShoppingBag } from "lucide-react";

import { useI18n } from "@/lib/i18n/client";
import ThemeToggle from "@/components/ThemeToggle";
import type { User } from "@/types/auth";
import { Badge } from "./Badge";
import { NavActionButton, NavActionLink } from "./NavAction";
import { ProfileMenu } from "./ProfileMenu";

interface NavbarMobileActionsProps {
  variant: "home" | "product" | "default";
  cartCount: number;
  user: User | null;
  isMember: boolean;
  isLoading: boolean;
  productWishlisted?: boolean;
  onToggleProductWishlist?: () => void;
  onSearchOpen: () => void;
  onMenuOpen: () => void;
  onLogout: () => void;
  logoutPending: boolean;
}

export function NavbarMobileActions({
  variant,
  cartCount,
  user,
  isLoading,
  productWishlisted,
  onToggleProductWishlist,
  onSearchOpen,
  onMenuOpen,
  onLogout,
  logoutPending,
}: NavbarMobileActionsProps) {
  const { t, href } = useI18n();

  if (variant === "product") {
    return (
      <div className="flex items-center gap-0.5 lg:hidden">
        <NavActionButton
          label={productWishlisted ? t("productWishlistRemoveAria") : t("productWishlistAddAria")}
          aria-pressed={productWishlisted}
          onClick={onToggleProductWishlist}
        >
          <Heart size={19} aria-hidden="true" fill={productWishlisted ? "currentColor" : "none"} />
        </NavActionButton>
        <NavActionLink href={href("/cart")} label={t("cart")}>
          <ShoppingBag size={19} aria-hidden="true" />
          <Badge count={cartCount} />
        </NavActionLink>
        <ProfileMenu
          user={user}
          isLoading={isLoading}
          onLogout={onLogout}
          logoutPending={logoutPending}
          compact
        />
        <NavActionButton label={t("openMenu")} onClick={onMenuOpen}>
          <Menu size={21} aria-hidden="true" />
        </NavActionButton>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-0.5 lg:hidden">
      <NavActionButton label={t("search")} onClick={onSearchOpen}>
        <Search size={19} aria-hidden="true" />
      </NavActionButton>
      <ThemeToggle className="h-10 w-10 border-transparent bg-transparent" />
      <NavActionLink href={href("/cart")} label={t("cart")}>
        <ShoppingBag size={19} aria-hidden="true" />
        <Badge count={cartCount} />
      </NavActionLink>
      <NavActionButton label={t("openMenu")} onClick={onMenuOpen}>
        <Menu size={21} aria-hidden="true" />
      </NavActionButton>
    </div>
  );
}
