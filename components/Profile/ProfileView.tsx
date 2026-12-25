"use client";

import { useState } from "react";
import Link from "next/link";

import AvatarCropModal from "@/components/Profile/AvatarCropModal";
import AvatarSelectionModal from "@/components/Profile/AvatarSelectionModal";
import CartSection from "@/components/Profile/CartSection";
import ProfileForm from "@/components/Profile/ProfileForm";
import ProfileHeader from "@/components/Profile/ProfileHeader";
import ProfileInformation from "@/components/Profile/ProfileInformation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMembership } from "@/hooks/useMembership";
import { useI18n } from "@/lib/i18n/client";

function ProfileSkeleton() {
  return (
    <div className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-7">
      <div className="flex items-center gap-4">
        <Skeleton className="h-20 w-20 shrink-0 rounded-full bg-background" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-5 w-40 bg-background" />
          <Skeleton className="h-4 w-28 bg-background" />
        </div>
      </div>
      <div className="mt-7 space-y-3">
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} className="h-14 w-full rounded-xl bg-background" />
        ))}
      </div>
    </div>
  );
}

export default function ProfileView() {
  const { user, isMember, isLoading, isError, refetch } = useMembership();
  const { t, href } = useI18n();
  const [isEditing, setIsEditing] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [cropModalOpen, setCropModalOpen] = useState(false);

  const loginHref = href(`/login?next=${encodeURIComponent(href("/profile"))}`);

  return (
    <section aria-labelledby="profile-title" className="page-container max-w-3xl pb-20 pt-8 md:pt-12">
      <h1 id="profile-title" className="mb-8 font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-5xl">
        {t("profileTitle")}
      </h1>

      {isLoading ? (
        <ProfileSkeleton />
      ) : isError ? (
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-14 text-center text-card-foreground">
          <p className="text-lg font-bold">{t("profileLoadErrorTitle")}</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink-secondary">{t("profileLoadErrorDesc")}</p>
          <Button type="button" onClick={() => refetch()} className="mt-6 rounded-full px-7">
            {t("retry")}
          </Button>
        </div>
      ) : !isMember || !user ? (
        <div className="rounded-2xl border border-line-subtle bg-card px-6 py-14 text-center text-card-foreground md:px-10">
          <p className="text-lg font-bold">{t("profileGuestTitle")}</p>
          <p className="mx-auto mt-2 mb-7 max-w-md text-sm leading-7 text-ink-secondary">{t("profileGuestDesc")}</p>
          <Link href={loginHref} className="btn-primary">{t("profileLoginCta")}</Link>
        </div>
      ) : isEditing ? (
        <>
          <ProfileForm user={user} onCancel={() => setIsEditing(false)} onSaved={() => setIsEditing(false)} />
          <CartSection />
        </>
      ) : (
        <>
          <div className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-7">
            <ProfileHeader user={user} onChangeAvatar={() => setAvatarModalOpen(true)} />
          </div>

          <ProfileInformation
            user={user}
            onEditProfile={() => setIsEditing(true)}
            onChangeAvatar={() => setAvatarModalOpen(true)}
          />

          <CartSection />

          <AvatarSelectionModal
            open={avatarModalOpen}
            user={user}
            onOpenChange={setAvatarModalOpen}
            onChangePicture={() => setCropModalOpen(true)}
          />
          <AvatarCropModal
            open={cropModalOpen}
            onOpenChange={setCropModalOpen}
            onUploaded={() => setAvatarModalOpen(false)}
          />
        </>
      )}
    </section>
  );
}
