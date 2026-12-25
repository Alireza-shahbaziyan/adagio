"use client";

import { useState } from "react";
import { Check, ImagePlus } from "lucide-react";

import { UserAvatar } from "@/components/Profile/UserAvatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useUpdateAvatar } from "@/hooks/useUpdateProfile";
import { BUILT_IN_AVATARS, presetForAvatar } from "@/lib/avatar";
import { useAppState } from "@/lib/app-state";
import { useI18n } from "@/lib/i18n/client";
import type { User } from "@/types/auth";

/**
 * Modal 1: shows the current profile picture prominently, lets the user pick
 * one of the built-in avatars (saved immediately through the profile update
 * API) and opens the custom crop/upload modal.
 */
export default function AvatarSelectionModal({
  open,
  user,
  onOpenChange,
  onChangePicture,
}: {
  open: boolean;
  user: User | null;
  onOpenChange: (open: boolean) => void;
  onChangePicture: () => void;
}) {
  const { t, direction } = useI18n();
  const { showToast } = useAppState();
  const uploadAvatar = useUpdateAvatar();
  const [error, setError] = useState<string | null>(null);

  const isPending = uploadAvatar.isPending;
  const selectedPreset = presetForAvatar(user?.avatar);

  function selectPreset(preset: string) {
    if (isPending) return;
    setError(null);
    fetch(preset)
      .then((response) => {
        if (!response.ok) throw new Error("preset-load-failed");
        return response.blob();
      })
      .then((blob) => {
        const name = preset.split("/").pop() ?? "avatar.png";
        uploadAvatar.mutate(
          { file: blob, fileName: name },
          {
            onSuccess: () => showToast(t("profileAvatarSavedToast")),
            onError: (uploadError) =>
              setError(
                uploadError instanceof Error && uploadError.message
                  ? uploadError.message
                  : t("profileUploadError"),
              ),
          },
        );
      })
      .catch(() => setError(t("profileUploadError")));
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!isPending) onOpenChange(next); }}>
      <DialogContent
        dir={direction}
        closeLabel={t("close")}
        className="max-h-[90vh] overflow-y-auto sm:max-w-md"
      >
        <h2 className="font-display text-2xl font-semibold text-popover-foreground">
          {t("profileAvatarTitle")}
        </h2>

        <div className="mt-5 flex flex-col items-center gap-6">
          <UserAvatar user={user} size={132} className="shadow-elevated" />

          <div className="w-full">
            <p className="mb-3 text-sm font-bold">{t("profileAvatarPick")}</p>
            <div className="flex items-center justify-center gap-4">
              {BUILT_IN_AVATARS.map((preset) => {
                const selected = selectedPreset === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    disabled={isPending}
                    aria-pressed={selected}
                    aria-label={preset.endsWith("woman.png") ? t("profileAvatarWoman") : t("profileAvatarMan")}
                    onClick={() => selectPreset(preset)}
                    className={`relative rounded-full p-1 transition-colors ${
                      selected
                        ? "ring-2 ring-action"
                        : "ring-1 ring-line-subtle hover:ring-line"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preset}
                      alt=""
                      width={64}
                      height={64}
                      className="h-16 w-16 rounded-full object-cover"
                    />
                    {selected ? (
                      <span className="absolute -bottom-1 -end-1 flex h-5 w-5 items-center justify-center rounded-full bg-action text-action-foreground">
                        <Check size={12} aria-hidden="true" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {error ? (
            <p role="alert" className="feedback-error w-full rounded-xl px-4 py-3 text-sm">
              {error}
            </p>
          ) : null}

          <Button
            type="button"
            disabled={isPending}
            onClick={() => {
              onOpenChange(false);
              onChangePicture();
            }}
            className="h-11 w-full rounded-full text-sm font-bold"
          >
            <ImagePlus size={17} aria-hidden="true" />
            {t("profileChangePicture")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
