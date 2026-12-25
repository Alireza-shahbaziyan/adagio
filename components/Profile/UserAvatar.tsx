"use client";

import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";

import { DEFAULT_AVATAR, resolveAvatarUrl } from "@/lib/avatar";
import { getUserInitial } from "@/lib/user";
import { cn } from "@/lib/utils";
import type { User } from "@/types/auth";

interface UserAvatarProps {
  user: Pick<User, "full_name" | "avatar"> | null | undefined;
  size?: number;
  className?: string;
}

type FallbackStage = "avatar" | "default" | "initial";

/**
 * Renders a user's avatar. Missing, null or invalid sources fall back to the
 * built-in default avatar; only if that asset itself fails to load does the
 * initial letter take over, so a broken image placeholder never shows.
 */
export function UserAvatar({ user, size = 32, className }: UserAvatarProps) {
  const resolved = resolveAvatarUrl(user?.avatar);
  const [stage, setStage] = useState<FallbackStage>("avatar");

  useEffect(() => {
    setStage("avatar");
  }, [resolved]);

  const src = stage === "avatar" ? resolved : DEFAULT_AVATAR;
  const initial = getUserInitial(user);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line-subtle bg-action-hover text-action-hover-foreground",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {stage !== "initial" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          onError={() =>
            setStage((current) =>
              current === "avatar" && resolved !== DEFAULT_AVATAR
                ? "default"
                : "initial",
            )
          }
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      ) : initial ? (
        <span
          className="font-bold leading-none"
          style={{ fontSize: Math.max(11, Math.round(size * 0.4)) }}
        >
          {initial}
        </span>
      ) : (
        <UserRound size={Math.round(size * 0.55)} />
      )}
    </span>
  );
}
