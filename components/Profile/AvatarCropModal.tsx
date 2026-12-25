"use client";

import { useEffect, useRef, useState } from "react";

import ImageCropper from "@/components/Profile/ImageCropper";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useUpdateAvatar } from "@/hooks/useUpdateProfile";
import { useAppState } from "@/lib/app-state";
import { useI18n } from "@/lib/i18n/client";
import { createCroppedImage, type CropState } from "@/lib/imageCrop";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

/** Modal 2: pick an image, crop it 1:1, then upload after confirmation. */
export default function AvatarCropModal({
  open,
  onOpenChange,
  onUploaded,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploaded?: () => void;
}) {
  const { t, direction } = useI18n();
  const { showToast } = useAppState();
  const uploadAvatar = useUpdateAvatar();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [imageSrc, setImageSrc] = useState("");
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null);
  const [crop, setCrop] = useState<CropState>({ x: 0, y: 0, zoom: 1 });
  const [error, setError] = useState<string | null>(null);

  const isPending = uploadAvatar.isPending;

  // Release the preview object URL whenever the selection changes.
  useEffect(() => {
    return () => {
      if (imageSrc) URL.revokeObjectURL(imageSrc);
    };
  }, [imageSrc]);

  useEffect(() => {
    if (!open) {
      setError(null);
    }
  }, [open]);

  function handleFile(selected: File | null) {
    setError(null);
    if (!selected) return;
    if (!ACCEPTED_TYPES.includes(selected.type)) {
      setError(t("profileUploadTypeError"));
      return;
    }
    if (selected.size > MAX_FILE_BYTES) {
      setError(t("profileUploadSizeError"));
      return;
    }
    const url = URL.createObjectURL(selected);
    const probe = new Image();
    probe.onload = () => {
      setFile(selected);
      setImageSrc(url);
      setNatural({ width: probe.naturalWidth || probe.width, height: probe.naturalHeight || probe.height });
      setCrop({ x: 0, y: 0, zoom: 1 });
    };
    probe.onerror = () => {
      URL.revokeObjectURL(url);
      setError(t("profileUploadTypeError"));
    };
    probe.src = url;
  }

  async function handleSave() {
    if (!file || !natural || isPending) return;
    setError(null);
    try {
      const blob = await createCroppedImage(file, crop);
      uploadAvatar.mutate(
        { file: blob, fileName: file.name || "avatar.jpg" },
        {
          onSuccess: () => {
            showToast(t("profileAvatarSavedToast"));
            onUploaded?.();
            onOpenChange(false);
          },
          onError: (uploadError) => {
            setError(
              uploadError instanceof Error && uploadError.message
                ? uploadError.message
                : t("profileUploadError"),
            );
          },
        },
      );
    } catch {
      setError(t("profileUploadError"));
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!isPending) onOpenChange(next); }}>
      <DialogContent
        dir={direction}
        closeLabel={t("close")}
        className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
      >
        <h2 className="font-display text-2xl font-semibold text-popover-foreground">
          {t("profileCropTitle")}
        </h2>
        <p className="mt-2 text-sm leading-7 text-ink-secondary">
          {t("profileCropDesc")}
        </p>

        <div className="mt-5 flex flex-col items-center gap-5">
          {!natural ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() => fileInputRef.current?.click()}
              className="flex h-40 w-full max-w-[280px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-sm text-ink-secondary transition-colors hover:border-line hover:bg-action-hover hover:text-action-hover-foreground"
            >
              {t("profileSelectImage")}
            </button>
          ) : (
            <ImageCropper
              imageSrc={imageSrc}
              naturalWidth={natural.width}
              naturalHeight={natural.height}
              crop={crop}
              onCropChange={setCrop}
            />
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            className="sr-only"
            onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
          />

          {natural ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() => fileInputRef.current?.click()}
              className="rounded-full px-5 text-xs"
            >
              {t("profileSelectAnotherImage")}
            </Button>
          ) : null}

          {error ? (
            <p role="alert" className="feedback-error w-full rounded-xl px-4 py-3 text-sm">
              {error}
            </p>
          ) : null}

          {isPending ? (
            <div className="w-full" aria-hidden="true">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-action-hover">
                <div className="h-full w-1/2 animate-pulse rounded-full bg-action" />
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
          <Button
            type="button"
            disabled={!natural || isPending}
            onClick={handleSave}
            className="h-11 flex-1 rounded-full text-sm font-bold"
          >
            {isPending ? t("profileUploading") : t("profileCropSave")}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
            className="h-11 flex-1 rounded-full text-sm"
          >
            {t("cancel")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
