"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useUpdateProfile } from "@/hooks/useUpdateProfile";
import { useAppState } from "@/lib/app-state";
import { ApiClientError } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n/client";
import { formatUserPhone, getUserDisplayName } from "@/lib/user";
import type { User } from "@/types/auth";

const MAX_FULL_NAME_LENGTH = 80;

/** Edit personal information: the user's display name (save/cancel). */
export default function ProfileForm({
  user,
  onCancel,
  onSaved,
}: {
  user: User;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const { t } = useI18n();
  const { showToast } = useAppState();
  const updateProfile = useUpdateProfile();

  const profileSchema = useMemo(
    () =>
      z.object({
        full_name: z
          .string()
          .max(MAX_FULL_NAME_LENGTH, t("profileNameMax", { max: MAX_FULL_NAME_LENGTH })),
      }),
    [t],
  );

  type ProfileFormValues = z.infer<typeof profileSchema>;

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { full_name: user.full_name ?? "" },
  });

  const isPending = updateProfile.isPending;

  const onSubmit = handleSubmit((values) => {
    if (isPending) return;
    clearErrors("root.server");
    updateProfile.mutate(
      { full_name: values.full_name.trim() },
      {
        onSuccess: () => {
          showToast(t("profileSavedToast"));
          onSaved();
        },
        onError: (error) => {
          if (error instanceof ApiClientError) {
            for (const [field, messages] of Object.entries(error.fieldErrors ?? {})) {
              const message = messages[0];
              if (!message) continue;
              if (field === "full_name") {
                setError(field, { type: "server", message });
              } else {
                setError("root.server", { type: "server", message });
              }
            }
            showToast(error.message);
            return;
          }
          setError("root.server", { type: "server", message: t("profileSaveError") });
        },
      },
    );
  });

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-line-subtle bg-card p-5 text-card-foreground md:p-7">
      <div className="mb-6">
        <p className="text-sm font-bold">{t("profileEditPersonal")}</p>
        <p className="mt-1 text-xs leading-5 text-ink-secondary">
          {t("profilePersonalDesc")}
        </p>
      </div>

      <FieldGroup>
        <Field data-invalid={Boolean(errors.full_name)}>
          <FieldLabel htmlFor="profile-full-name">{t("profileFullNameLabel")}</FieldLabel>
          <Input
            id="profile-full-name"
            autoComplete="name"
            placeholder={t("profileFullNamePlaceholder")}
            aria-invalid={Boolean(errors.full_name)}
            disabled={isPending}
            {...register("full_name")}
          />
          {errors.full_name && <FieldError>{errors.full_name.message}</FieldError>}
        </Field>

        <Field>
          <FieldLabel htmlFor="profile-phone">{t("profilePhone")}</FieldLabel>
          <Input id="profile-phone" dir="ltr" value={user.phone} readOnly disabled className="text-start" />
          <FieldDescription>
            {t("profilePhoneReadonly", { name: getUserDisplayName(user, t("profileFallbackName")) })}
          </FieldDescription>
        </Field>
      </FieldGroup>

      {errors.root?.server?.message && (
        <p role="alert" className="feedback-error mt-4 rounded-xl px-4 py-3 text-sm">
          {errors.root.server.message}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        <Button type="submit" disabled={isPending} className="h-11 flex-1 rounded-full text-sm font-bold">
          {isPending ? t("profileSaving") : t("profileSave")}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending} className="h-11 flex-1 rounded-full text-sm">
          {t("profileCancel")}
        </Button>
      </div>

      <p className="mt-4 text-xs leading-6 text-ink-secondary">
        {t("profilePhone")}: <span dir="ltr">{formatUserPhone(user.phone) || "—"}</span>
      </p>
    </form>
  );
}
