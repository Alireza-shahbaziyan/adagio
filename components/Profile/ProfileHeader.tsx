"use client";

import { Camera } from "lucide-react";

import { UserAvatar } from "@/components/Profile/UserAvatar";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";
import { formatUserPhone, getUserDisplayName } from "@/lib/user";
import type { User } from "@/types/auth";

/**
 * Profile hero: the avatar (clickable to change it) with the user's display
 * name and phone number.
 */
export default function ProfileHeader({
  user,
  onChangeAvatar,
}: {
  user: User;
  onChangeAvatar: () => void;
}) {
  const { t } = useI18n();
  const phone = formatUserPhone(user.phone);

  return (
    <div className="flex flex-wrap items-center gap-5">
      <button
        type="button"
        onClick={onChangeAvatar}
        aria-label={t("profileChangePicture")}
        className="group relative rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <UserAvatar user={user} size={96} />
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-ink/45 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Camera size={22} aria-hidden="true" />
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xl font-bold">
          {getUserDisplayName(user, t("profileFallbackName"))}
        </p>
        {phone ? (
          <p dir="ltr" className="mt-1 truncate text-start text-sm text-ink-secondary">
            {phone}
          </p>
        ) : null}
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onChangeAvatar}
        className="h-10 shrink-0 rounded-full px-5 text-xs"
      >
        {t("profileChangePicture")}
      </Button>
    </div>
  );
}
