"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CaretDown,
  List,
  MagnifyingGlass,
  ShoppingCart,
  UserCircle,
} from "@phosphor-icons/react";

import LanguageSwitcher from "@/components/LanguageSwitcher";
import SearchDialog from "@/components/SearchDialog";
import ThemeToggle from "@/components/ThemeToggle";
import { useAppState } from "@/lib/app-state";
import { useCartItemCount } from "@/lib/cart";
import { useI18n } from "@/lib/i18n/client";
import { stripLocalePrefix } from "@/lib/i18n/routing";
import { formatUserPhone, getUserDisplayName } from "@/lib/user";
import { cn } from "@/lib/utils";
import { useLogout } from "@/hooks/useLogout";
import { useMembership } from "@/hooks/useMembership";
import { HomeMobileMenu, type HomeHeaderCategory } from "./HomeMobileMenu";

const iconButtonClass =
  "relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-hover hover:text-accent disabled:pointer-events-none disabled:opacity-50";

function HeaderCountBadge({ count }: { count: number }) {
  if (!count || count <= 0) return null;
  return (
    <span
      aria-hidden="true"
      className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-primary-foreground"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

export default function HomeHeader({
  categories,
  logo,
  showWordmark,
}: {
  categories: HomeHeaderCategory[];
  logo: string;
  showWordmark: boolean;
}) {
  const pathname = usePathname() || "/";
  const { t, href } = useI18n();
  const { user, isLoading } = useMembership();
  const { mutate: logout, isPending: logoutPending } = useLogout();
  const { showToast } = useAppState();
  const cartCount = useCartItemCount();

  const [productsOpen, setProductsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const productsRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const cleanPath = stripLocalePrefix(pathname).pathname.split("?")[0] || "/";
  const isActive = (target: string) =>
    target === "/"
      ? cleanPath === "/"
      : cleanPath === target || cleanPath.startsWith(`${target}/`);

  const isProductsActive = isActive("/products") || isActive("/categories");

  useEffect(() => {
    setProductsOpen(false);
    setAccountOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (productsRef.current && !productsRef.current.contains(target)) {
        setProductsOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(target)) {
        setAccountOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProductsOpen(false);
        setAccountOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function handleLogout() {
    setAccountOpen(false);
    logout(undefined, {
      onSuccess: () => showToast(t("toastLogoutSuccess")),
      onError: () => showToast(t("toastLogoutError")),
    });
  }

  const navLinkClass = (active: boolean) =>
    cn(
      "relative whitespace-nowrap py-1 text-sm font-semibold transition-colors",
      "after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:origin-center after:rounded-full after:bg-accent after:transition-transform",
      active
        ? "text-accent after:scale-x-100"
        : "text-foreground hover:text-accent after:scale-x-0 hover:after:scale-x-100",
    );

  const displayName = user ? getUserDisplayName(user, t("profileFallbackName")) : "";
  const userPhone = user ? formatUserPhone(user.phone) : "";

  return (
    <>
      <header className="sticky top-0 z-[100] border-b border-border bg-background/95 text-foreground shadow-[0_2px_20px_rgba(8,6,58,0.04)] backdrop-blur-md">
        <nav
          aria-label={t("menu")}
          className="page-container flex h-[72px] items-center justify-between gap-3 xl:h-[80px]"
        >
          <Link
            href={href("/")}
            className="flex min-w-0 shrink-0 items-center gap-2.5"
            aria-label={t("brandName")}
          >
            <Image
              src={logo}
              alt={t("brandName")}
              width={showWordmark ? 48 : 200}
              height={showWordmark ? 48 : 56}
              priority
              className={
                showWordmark
                  ? "h-11 w-11 object-contain dark:brightness-0 dark:invert"
                  : "h-10 w-auto max-w-[150px] object-contain dark:brightness-0 dark:invert sm:h-11 sm:max-w-[180px] xl:h-12 xl:max-w-[200px]"
              }
            />
            {showWordmark ? (
              <span className="font-display text-[22px] font-semibold leading-none tracking-tight text-foreground md:text-2xl">
                {t("brandName")}
              </span>
            ) : null}
          </Link>

          <div className="hidden flex-1 items-center justify-center gap-5 lg:flex xl:gap-7">
            <Link
              href={href("/")}
              className={navLinkClass(isActive("/"))}
              aria-current={isActive("/") ? "page" : undefined}
            >
              {t("whNavHome")}
            </Link>

            <div
              ref={productsRef}
              className="relative"
              onMouseEnter={() => setProductsOpen(true)}
              onMouseLeave={() => setProductsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setProductsOpen((open) => !open)}
                aria-expanded={productsOpen}
                aria-haspopup="true"
                aria-controls="home-products-menu"
                className={cn(navLinkClass(isProductsActive), "inline-flex items-center gap-1")}
              >
                {t("whNavProducts")}
                <CaretDown
                  size={13}
                  weight="bold"
                  aria-hidden="true"
                  className={cn("transition-transform", productsOpen && "rotate-180")}
                />
              </button>

              {productsOpen ? (
                <div className="absolute start-0 top-full z-50 w-64 pt-3">
                  <div
                    id="home-products-menu"
                    className="rounded-2xl border border-border bg-popover p-2.5 text-popover-foreground shadow-[0_20px_50px_rgba(8,6,58,0.14)]"
                  >
                    <Link
                      href={href("/products")}
                      onClick={() => setProductsOpen(false)}
                      className="flex rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-hover hover:text-accent"
                    >
                      {t("whNavAllProducts")}
                    </Link>
                    <Link
                      href={href("/categories")}
                      onClick={() => setProductsOpen(false)}
                      className="flex rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-hover hover:text-accent"
                    >
                      {t("whNavCategories")}
                    </Link>
                    {categories.length > 0 ? (
                      <>
                        <div className="my-2 h-px bg-border" aria-hidden="true" />
                        {categories.map((category) => (
                          <Link
                            key={category.slug}
                            href={href(`/categories/${category.slug}`)}
                            onClick={() => setProductsOpen(false)}
                            className="flex rounded-xl px-3 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-hover hover:text-accent"
                          >
                            {category.title}
                          </Link>
                        ))}
                      </>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>

            <Link
              href={href("/about")}
              className={navLinkClass(isActive("/about"))}
              aria-current={isActive("/about") ? "page" : undefined}
            >
              {t("whNavAbout")}
            </Link>
            <Link
              href={href("/blog")}
              className={navLinkClass(isActive("/blog"))}
              aria-current={isActive("/blog") ? "page" : undefined}
            >
              {t("whNavBlog")}
            </Link>
            <Link href={`${href("/")}#faq`} className={navLinkClass(false)}>
              {t("whNavFaq")}
            </Link>
            <Link
              href={href("/contact-me")}
              className={navLinkClass(isActive("/contact-me"))}
              aria-current={isActive("/contact-me") ? "page" : undefined}
            >
              {t("whNavContact")}
            </Link>
          </div>

          <div className="hidden items-center gap-0.5 lg:flex">
            <button
              type="button"
              aria-label={t("search")}
              onClick={() => setSearchOpen(true)}
              className={iconButtonClass}
            >
              <MagnifyingGlass size={20} weight="bold" aria-hidden="true" />
            </button>

            <LanguageSwitcher className="mx-1" />
            <ThemeToggle />

            <Link
              href={href("/cart")}
              aria-label={t("cart")}
              className={cn(iconButtonClass, "relative")}
            >
              <ShoppingCart size={21} weight="bold" aria-hidden="true" />
              <HeaderCountBadge count={cartCount} />
            </Link>

            {isLoading ? (
              <span
                aria-hidden="true"
                className={cn(iconButtonClass, "pointer-events-none text-text-muted")}
              >
                <UserCircle size={22} weight="bold" aria-hidden="true" />
              </span>
            ) : user ? (
              <div ref={accountRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((open) => !open)}
                  aria-expanded={accountOpen}
                  aria-haspopup="true"
                  aria-label={`${t("account")}: ${displayName}`}
                  className={cn(
                    iconButtonClass,
                    accountOpen && "bg-surface-hover text-accent",
                  )}
                >
                  <UserCircle size={22} weight="bold" aria-hidden="true" />
                </button>
                {accountOpen ? (
                  <div className="absolute end-0 top-full z-50 w-64 pt-3">
                    <div className="rounded-2xl border border-border bg-popover p-2.5 text-popover-foreground shadow-[0_20px_50px_rgba(8,6,58,0.14)]">
                      <div className="px-3 py-2">
                        <p className="truncate text-sm font-bold">{displayName}</p>
                        {userPhone ? (
                          <p dir="ltr" className="mt-0.5 truncate text-start text-xs text-text-muted">
                            {userPhone}
                          </p>
                        ) : null}
                      </div>
                      <div className="my-2 h-px bg-border" aria-hidden="true" />
                      <Link
                        href={href("/profile")}
                        onClick={() => setAccountOpen(false)}
                        className="flex rounded-xl px-3 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-hover hover:text-accent"
                      >
                        {t("profile")}
                      </Link>
                      <Link
                        href={href("/orders")}
                        onClick={() => setAccountOpen(false)}
                        className="flex rounded-xl px-3 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-hover hover:text-accent"
                      >
                        {t("orders")}
                      </Link>
                      <Link
                        href={href("/wishlist")}
                        onClick={() => setAccountOpen(false)}
                        className="flex rounded-xl px-3 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-hover hover:text-accent"
                      >
                        {t("wishlist")}
                      </Link>
                      <div className="my-2 h-px bg-border" aria-hidden="true" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={logoutPending}
                        className="flex w-full rounded-xl px-3 py-2.5 text-start text-sm font-semibold text-accent transition-colors hover:bg-surface-hover disabled:opacity-60"
                      >
                        {logoutPending ? `${t("logout")}…` : t("logout")}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <Link
                href={href("/login")}
                aria-label={t("login")}
                className={iconButtonClass}
              >
                <UserCircle size={22} weight="bold" aria-hidden="true" />
              </Link>
            )}
          </div>

          <div className="flex items-center gap-0.5 lg:hidden">
            <button
              type="button"
              aria-label={t("search")}
              onClick={() => setSearchOpen(true)}
              className={iconButtonClass}
            >
              <MagnifyingGlass size={20} weight="bold" aria-hidden="true" />
            </button>
            <Link
              href={href("/cart")}
              aria-label={t("cart")}
              className={cn(iconButtonClass, "relative")}
            >
              <ShoppingCart size={21} weight="bold" aria-hidden="true" />
              <HeaderCountBadge count={cartCount} />
            </Link>
            <button
              type="button"
              aria-label={t("openMenu")}
              onClick={() => setMenuOpen(true)}
              className={iconButtonClass}
            >
              <List size={22} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      {menuOpen ? (
        <HomeMobileMenu
          categories={categories}
          logo={logo}
          showWordmark={showWordmark}
          user={user ?? null}
          isMember={Boolean(user)}
          logoutPending={logoutPending}
          onClose={() => setMenuOpen(false)}
          onLogout={handleLogout}
        />
      ) : null}

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
