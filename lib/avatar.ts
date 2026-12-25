/** Default profile picture used whenever the user has none (or an invalid one). */
export const DEFAULT_AVATAR = "/assets/avatars/man.png";

/** The predefined avatars users can pick from in the profile. */
export const BUILT_IN_AVATARS = [
  "/assets/avatars/man.png",
  "/assets/avatars/woman.png",
] as const;

/** Accepts root-relative paths, data URIs and absolute URLs; rejects junk. */
export function isUsableAvatarUrl(value: string | null | undefined): boolean {
  const trimmed = value?.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:image/") ||
    /^https?:\/\//i.test(trimmed)
  );
}

/** Resolves a stored avatar value to a renderable URL, with the default fallback. */
export function resolveAvatarUrl(value: string | null | undefined): string {
  const trimmed = value?.trim();
  return trimmed && isUsableAvatarUrl(trimmed) ? trimmed : DEFAULT_AVATAR;
}

/** True when the stored avatar is one of the built-in presets. */
export function isBuiltInAvatar(value: string | null | undefined): boolean {
  return presetForAvatar(value) !== null;
}

/**
 * Resolves which built-in preset a stored avatar corresponds to. Uploaded
 * preset files keep their base name (`man.png` / `woman.png`) in the backend
 * media URL; custom uploads match nothing and return null.
 */
export function presetForAvatar(
  value: string | null | undefined,
): (typeof BUILT_IN_AVATARS)[number] | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const name =
    trimmed.split(/[?#]/)[0].split("/").pop()?.toLowerCase() ?? "";
  return (
    BUILT_IN_AVATARS.find((preset) => {
      const base = preset.split("/").pop() ?? "";
      return name === base || name.startsWith(base.replace(".png", ""));
    }) ?? null
  );
}
