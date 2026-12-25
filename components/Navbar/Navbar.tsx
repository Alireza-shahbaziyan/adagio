"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { useCartItemCount } from "@/lib/cart";
import { useWishlistCount } from "@/lib/wishlist";
import { useAppState } from "@/lib/app-state";
import { useI18n } from "@/lib/i18n/client";
import { BRAND } from "@/lib/brand";
import { useMembership } from "@/hooks/useMembership";
import { useLogout } from "@/hooks/useLogout";
import SearchDialog from "@/components/SearchDialog";
import { NavbarDesktopActions } from "./NavbarDesktopActions";
import { NavbarMobileActions } from "./NavbarMobileActions";
import { MobileMenu } from "./MobileMenu";
import { NAV_LINKS } from "./navLinks";

export default function Navbar({
  variant,
  productWishlisted,
  onToggleProductWishlist,
}: {
  variant: "home" | "product" | "default";
  productWishlisted?: boolean;
  onToggleProductWishlist?: () => void;
}) {
  const { user, isLoading } = useMembership();
  const { mutate: logout, isPending: logoutPending } = useLogout();
  const { showToast } = useAppState();
  const { t, href } = useI18n();
  const wishlistCount = useWishlistCount();
  const cartCount = useCartItemCount();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  function handleLogout() {
    logout(undefined, {
      onSuccess: () => showToast(t("toastLogoutSuccess")),
      onError: () => showToast(t("toastLogoutError")),
    });
  }

  const actionProps = {
    user: user ?? null,
    isMember: Boolean(user),
    isLoading,
    cartCount,
    productWishlisted,
    onToggleProductWishlist,
    onSearchOpen: () => setSearchOpen(true),
    onLogout: handleLogout,
    logoutPending,
  };

  return (
    <>
      <header className="sticky top-0 z-[100] border-b border-line-subtle bg-card/92 text-card-foreground backdrop-blur-md">
        <nav
          aria-label={t("menu")}
          className="page-container flex h-16 items-center justify-between gap-3 md:h-[72px]"
        >
          <Link href={href("/")} className="flex shrink-0 items-center gap-2.5" aria-label={t("brandName")}>
            <Image
              src={BRAND.logoPath}
              alt=""
              width={42}
              height={42}
              priority
              className="h-10 w-10 rounded-xl object-cover md:h-11 md:w-11"
            />
            <span className="font-display text-[22px] font-semibold leading-none tracking-tight md:text-2xl">
              {t("brandName")}
            </span>
          </Link>

          <div className="hidden flex-1 items-center justify-center gap-7 lg:flex xl:gap-9">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={href(link.href)}
                className="whitespace-nowrap text-sm font-medium text-ink transition-colors hover:text-link hover:underline hover:underline-offset-4"
              >
                {t(link.labelKey)}
              </Link>
            ))}
          </div>

          <NavbarDesktopActions {...actionProps} variant={variant} wishlistCount={wishlistCount} />
          <NavbarMobileActions
            {...actionProps}
            variant={variant}
            onMenuOpen={() => setMenuOpen(true)}
          />
        </nav>
      </header>

      {menuOpen && (
        <MobileMenu
          user={user ?? null}
          isMember={Boolean(user)}
          logoutPending={logoutPending}
          onLogout={handleLogout}
          onClose={() => setMenuOpen(false)}
        />
      )}

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
