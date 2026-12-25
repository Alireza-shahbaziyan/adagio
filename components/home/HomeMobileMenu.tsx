"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CaretDown,
  CaretRight,
  ShoppingCart,
  UserCircle,
  X,
} from "@phosphor-icons/react";

import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { useI18n } from "@/lib/i18n/client";
import { formatUserPhone, getUserDisplayName } from "@/lib/user";
import { cn } from "@/lib/utils";
import type { User } from "@/types/auth";

export interface HomeHeaderCategory {
  title: string;
  slug: string;
}

interface HomeMobileMenuProps {
  categories: HomeHeaderCategory[];
  logo: string;
  showWordmark: boolean;
  user: User | null;
  isMember: boolean;
  logoutPending: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export function HomeMobileMenu({
  categories,
  logo,
  showWordmark,
  user,
  isMember,
  logoutPending,
  onClose,
  onLogout,
}: HomeMobileMenuProps) {
  const { t, href } = useI18n();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [productsOpen, setProductsOpen] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const linkClass =
    "group flex items-center justify-between border-b border-border py-4 text-base font-semibold text-foreground transition-colors hover:text-accent";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("menu")}
      className="fixed inset-0 z-[200] flex flex-col bg-background text-foreground lg:hidden"
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-5 py-3">
        <Link href={href("/")} onClick={onClose} className="flex min-w-0 items-center gap-2.5">
          <Image
            src={logo}
            alt={t("brandName")}
            width={showWordmark ? 44 : 170}
            height={44}
            className={showWordmark ? "h-10 w-10 object-contain dark:brightness-0 dark:invert" : "h-9 w-auto max-w-[160px] object-contain dark:brightness-0 dark:invert"}
          />
          {showWordmark ? (
            <span className="font-display text-xl font-semibold leading-none text-foreground">
              {t("brandName")}
            </span>
          ) : null}
        </Link>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={t("closeMenu")}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-accent hover:text-accent"
        >
          <X size={20} weight="bold" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-[calc(28px+env(safe-area-inset-bottom))] pt-2">
        <nav aria-label={t("menu")} className="flex flex-col">
          <Link href={href("/")} onClick={onClose} className={linkClass}>
            <span>{t("whNavHome")}</span>
            <CaretRight size={16} weight="bold" aria-hidden="true" className="rtl:rotate-180" />
          </Link>

          <div className="border-b border-border">
            <button
              type="button"
              onClick={() => setProductsOpen((open) => !open)}
              aria-expanded={productsOpen}
              aria-controls="home-mobile-products"
              className="flex w-full items-center justify-between py-4 text-start text-base font-semibold text-foreground transition-colors hover:text-accent"
            >
              <span>{t("whNavProducts")}</span>
              <CaretDown
                size={16}
                weight="bold"
                aria-hidden="true"
                className={cn("transition-transform", productsOpen && "rotate-180")}
              />
            </button>
            {productsOpen ? (
              <div id="home-mobile-products" className="grid gap-1 pb-4 ps-3">
                <Link
                  href={href("/products")}
                  onClick={onClose}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-hover hover:text-accent"
                >
                  {t("whNavAllProducts")}
                </Link>
                <Link
                  href={href("/categories")}
                  onClick={onClose}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-hover hover:text-accent"
                >
                  {t("whNavCategories")}
                </Link>
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    href={href(`/categories/${category.slug}`)}
                    onClick={onClose}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-hover hover:text-accent"
                  >
                    {category.title}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          <Link href={href("/about")} onClick={onClose} className={linkClass}>
            <span>{t("whNavAbout")}</span>
            <CaretRight size={16} weight="bold" aria-hidden="true" className="rtl:rotate-180" />
          </Link>
          <Link href={href("/blog")} onClick={onClose} className={linkClass}>
            <span>{t("whNavBlog")}</span>
            <CaretRight size={16} weight="bold" aria-hidden="true" className="rtl:rotate-180" />
          </Link>
          <Link href={`${href("/")}#faq`} onClick={onClose} className={linkClass}>
            <span>{t("whNavFaq")}</span>
            <CaretRight size={16} weight="bold" aria-hidden="true" className="rtl:rotate-180" />
          </Link>
          <Link href={href("/contact-me")} onClick={onClose} className={linkClass}>
            <span>{t("whNavContact")}</span>
            <CaretRight size={16} weight="bold" aria-hidden="true" className="rtl:rotate-180" />
          </Link>
        </nav>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <Link
            href={href("/cart")}
            onClick={onClose}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border-strong px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <ShoppingCart size={18} weight="bold" aria-hidden="true" />
            {t("cart")}
          </Link>
          <Link
            href={href(user ? "/profile" : "/login")}
            onClick={onClose}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border-strong px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <UserCircle size={18} weight="bold" aria-hidden="true" />
            {user ? t("account") : t("login")}
          </Link>
        </div>

        {isMember && user ? (
          <div className="mt-4 rounded-2xl border border-border bg-surface p-4">
            <p className="truncate text-sm font-bold text-foreground">
              {getUserDisplayName(user, t("profileFallbackName"))}
            </p>
            <p dir="ltr" className="mt-1 truncate text-start text-xs text-text-muted">
              {formatUserPhone(user.phone)}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link
                href={href("/profile")}
                onClick={onClose}
                className="rounded-full border border-border-strong bg-card px-3 py-2.5 text-center text-xs font-semibold text-foreground"
              >
                {t("profile")}
              </Link>
              <Link
                href={href("/orders")}
                onClick={onClose}
                className="rounded-full border border-border-strong bg-card px-3 py-2.5 text-center text-xs font-semibold text-foreground"
              >
                {t("orders")}
              </Link>
              <Link
                href={href("/wishlist")}
                onClick={onClose}
                className="rounded-full border border-border-strong bg-card px-3 py-2.5 text-center text-xs font-semibold text-foreground"
              >
                {t("wishlist")}
              </Link>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                disabled={logoutPending}
                className="rounded-full border border-accent px-3 py-2.5 text-center text-xs font-semibold text-accent disabled:opacity-60"
              >
                {t("logout")}
              </button>
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-5">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
