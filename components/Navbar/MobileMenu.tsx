"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, X } from "lucide-react";

import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { UserAvatar } from "@/components/Profile/UserAvatar";
import { BRAND } from "@/lib/brand";
import { useI18n } from "@/lib/i18n/client";
import { formatUserPhone, getUserDisplayName } from "@/lib/user";
import type { User } from "@/types/auth";
import { MOBILE_EXTRA_LINKS, NAV_LINKS } from "./navLinks";

interface MobileMenuProps {
  user: User | null;
  isMember: boolean;
  onClose: () => void;
  onLogout: () => void;
  logoutPending: boolean;
}

export function MobileMenu({
  user,
  isMember,
  onClose,
  onLogout,
  logoutPending,
}: MobileMenuProps) {
  const { t, href } = useI18n();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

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

  const allLinks = [...NAV_LINKS, ...MOBILE_EXTRA_LINKS];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("menu")}
      className="fixed inset-0 z-[200] flex flex-col bg-background text-foreground lg:hidden"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-line-subtle px-5 py-3">
        <Link href={href("/")} onClick={onClose} className="flex items-center gap-2.5">
          <Image
            src={BRAND.logoPath}
            alt=""
            width={38}
            height={38}
            className="h-9 w-9 rounded-xl object-cover"
          />
          <span className="font-display text-xl leading-none">{t("brandName")}</span>
        </Link>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={t("closeMenu")}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-subtle bg-card text-ink"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3">
        <div className="mb-5 flex items-center justify-between gap-3">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>

        <nav aria-label={t("menu")} className="flex flex-col">
          {allLinks.map((link) => (
            <Link
              key={link.href}
              href={href(link.href)}
              onClick={onClose}
              className="group flex items-center justify-between border-b border-line-subtle py-4 text-lg font-bold text-ink"
            >
              <span>{t(link.labelKey)}</span>
              <ChevronRight
                size={17}
                aria-hidden="true"
                className="text-ink-secondary transition-transform group-hover:translate-x-0.5 rtl:rotate-180"
              />
            </Link>
          ))}
        </nav>

        {isMember && user ? (
          <div className="mt-6 rounded-2xl border border-line-subtle bg-card p-4 text-card-foreground">
            <Link
              href={href("/profile")}
              onClick={onClose}
              className="flex items-center gap-3 rounded-xl p-1"
            >
              <UserAvatar user={user} size={44} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">
                  {getUserDisplayName(user, t("profileFallbackName"))}
                </span>
                <span dir="ltr" className="mt-0.5 block truncate text-start text-xs text-ink-secondary">
                  {formatUserPhone(user.phone)}
                </span>
              </span>
            </Link>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link
                href={href("/profile")}
                onClick={onClose}
                className="rounded-full border border-line-subtle px-3 py-2.5 text-center text-sm font-medium"
              >
                {t("profile")}
              </Link>
              <Link
                href={href("/orders")}
                onClick={onClose}
                className="rounded-full border border-line-subtle px-3 py-2.5 text-center text-sm font-medium"
              >
                {t("orders")}
              </Link>
              <Link
                href={href("/wishlist")}
                onClick={onClose}
                className="rounded-full border border-line-subtle px-3 py-2.5 text-center text-sm font-medium"
              >
                {t("wishlist")}
              </Link>
              <Link
                href={href("/cart")}
                onClick={onClose}
                className="rounded-full border border-line-subtle px-3 py-2.5 text-center text-sm font-medium"
              >
                {t("cart")}
              </Link>
            </div>
            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              disabled={logoutPending}
              className="mt-3 w-full rounded-full border border-line px-4 py-3 text-sm font-medium text-ink"
            >
              {t("logout")}
            </button>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground">
            <p className="mb-1.5 text-sm font-bold">{t("account")}</p>
            <p className="mb-4 text-xs leading-6 text-ink-secondary">{t("wishlistLoginDesc")}</p>
            <Link href={href("/login")} onClick={onClose} className="btn-primary w-full">
              {t("login")}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
