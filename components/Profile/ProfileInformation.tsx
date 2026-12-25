"use client";

import { Image as ImageIcon, Lock, Pencil, Phone, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";
import { formatUserPhone, getUserDisplayName } from "@/lib/user";
import type { User } from "@/types/auth";

function InfoRow({
  icon,
  label,
  value,
  readOnly = false,
  ltr = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  readOnly?: boolean;
  ltr?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-3 px-4 py-4">
      <dt className="flex w-36 shrink-0 items-center gap-2 text-xs text-ink-secondary">
        {icon}
        {label}
      </dt>
      <dd
        dir={ltr ? "ltr" : undefined}
        className={`min-w-0 flex-1 truncate text-start text-sm ${readOnly ? "text-ink-secondary" : "font-medium"}`}
      >
        {value || "—"}
      </dd>
      {readOnly ? (
        <span className="flex shrink-0 items-center gap-1 text-[11px] text-ink-secondary">
          <Lock size={11} aria-hidden="true" />
          {t("profileReadonly")}
        </span>
      ) : null}
    </div>
  );
}

function SectionCard({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-7">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">{title}</h2>
          <p className="mt-1 text-xs leading-6 text-ink-secondary">{description}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Personal / account information cards with edit and read-only semantics. */
export default function ProfileInformation({
  user,
  onEditProfile,
  onChangeAvatar,
}: {
  user: User;
  onEditProfile: () => void;
  onChangeAvatar: () => void;
}) {
  const { t } = useI18n();

  return (
    <div className="mt-8 flex flex-col gap-6">
      <SectionCard
        title={t("profilePersonalTitle")}
        description={t("profilePersonalDesc")}
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onEditProfile}
            className="h-9 rounded-full px-4 text-xs"
          >
            <Pencil size={13} aria-hidden="true" />
            {t("profileEdit")}
          </Button>
        }
      >
        <dl className="divide-y divide-line-subtle overflow-hidden rounded-xl border border-line-subtle">
          <InfoRow
            icon={<UserRound size={15} aria-hidden="true" />}
            label={t("profileFullName")}
            value={getUserDisplayName(user, t("profileFallbackName"))}
          />
          <InfoRow
            icon={<Phone size={15} aria-hidden="true" />}
            label={t("profilePhone")}
            value={formatUserPhone(user.phone)}
            readOnly
            ltr
          />
          <InfoRow
            icon={<ImageIcon size={15} aria-hidden="true" />}
            label={t("profileAvatar")}
            value={user.avatar?.trim() ? t("profileAvatarSet") : t("profileAvatarDefault")}
          />
        </dl>
      </SectionCard>

      <SectionCard
        title={t("profileAccountTitle")}
        description={t("profileAccountDesc")}
      >
        <dl className="divide-y divide-line-subtle overflow-hidden rounded-xl border border-line-subtle">
          <InfoRow
            icon={<UserRound size={15} aria-hidden="true" />}
            label={t("profileUserId")}
            value={String(user.id)}
            readOnly
            ltr
          />
        </dl>
      </SectionCard>

      <SectionCard
        title={t("profileSettingsTitle")}
        description={t("profileSettingsDesc")}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            onClick={onEditProfile}
            className="h-11 flex-1 rounded-full text-sm font-bold"
          >
            {t("profileEditPersonal")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onChangeAvatar}
            className="h-11 flex-1 rounded-full text-sm"
          >
            {t("profileChangePicture")}
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}
