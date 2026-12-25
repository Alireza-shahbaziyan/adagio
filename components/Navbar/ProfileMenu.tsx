"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Star, UserRound } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDownIcon } from "@/components/icons";
import { UserAvatar } from "@/components/Profile/UserAvatar";
import { useI18n } from "@/lib/i18n/client";
import { formatUserPhone, getUserDisplayName } from "@/lib/user";
import type { User } from "@/types/auth";
import { NavActionLink } from "./NavAction";

interface ProfileMenuProps {
  user: User | null;
  isLoading: boolean;
  onLogout: () => void;
  logoutPending?: boolean;
  compact?: boolean;
}

export function ProfileMenu({
  user,
  isLoading,
  onLogout,
  logoutPending = false,
  compact = false,
}: ProfileMenuProps) {
  const pathname = usePathname();
  const { t, href } = useI18n();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (isLoading) {
    return (
      <span aria-hidden="true" className="inline-flex h-10 w-10 items-center justify-center">
        <span className="h-7 w-7 animate-pulse rounded-full bg-ink/10" />
      </span>
    );
  }

  if (!user) {
    return (
      <NavActionLink href={href("/login")} label={t("login")}>
        <UserRound size={19} aria-hidden="true" />
      </NavActionLink>
    );
  }

  const displayName = getUserDisplayName(user, t("profileFallbackName"));
  const phone = formatUserPhone(user.phone);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        openOnHover
        delay={120}
        closeDelay={180}
        aria-label={`${t("account")}: ${displayName}`}
        className="group flex h-10 items-center gap-2 rounded-full border border-transparent px-1.5 text-ink transition-colors hover:border-line-subtle hover:bg-action-hover hover:text-action-hover-foreground data-[popup-open]:border-line-subtle"
      >
        {!compact && (
          <span className="hidden max-w-28 truncate text-sm lg:block">{displayName}</span>
        )}
        <UserAvatar user={user} size={compact ? 27 : 30} />
        {!compact && (
          <span className="hidden text-ink-secondary transition-transform group-data-[popup-open]:rotate-180 sm:block">
            <ChevronDownIcon size={13} />
          </span>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={10} className="w-64 min-w-0 p-1.5">
        <div className="flex items-center gap-3 rounded-md px-2 py-2.5">
          <UserAvatar user={user} size={38} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-popover-foreground">{displayName}</p>
            {phone && (
              <p dir="ltr" className="mt-0.5 truncate text-start text-xs text-ink-secondary">
                {phone}
              </p>
            )}
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem render={<Link href={href("/profile")} />} className="cursor-pointer px-2 py-2">
          <UserRound size={16} aria-hidden="true" />
          {t("profile")}
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href={href("/orders")} />} className="cursor-pointer px-2 py-2">
          {t("orders")}
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href={href("/reviews")} />} className="cursor-pointer px-2 py-2">
          <Star size={16} aria-hidden="true" />
          {t("reviewsNav")}
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href={href("/wishlist")} />} className="cursor-pointer px-2 py-2">
          {t("wishlist")}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          disabled={logoutPending}
          onClick={() => {
            setOpen(false);
            onLogout();
          }}
          className="cursor-pointer px-2 py-2"
        >
          <LogOut size={16} aria-hidden="true" />
          {logoutPending ? `${t("logout")}…` : t("logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
