import { describe, expect, it } from "vitest";

import {
  BUILT_IN_AVATARS,
  DEFAULT_AVATAR,
  isUsableAvatarUrl,
  presetForAvatar,
  resolveAvatarUrl,
} from "@/lib/avatar";

describe("avatar resolution", () => {
  it("falls back to the default avatar for null, undefined and empty values", () => {
    expect(resolveAvatarUrl(null)).toBe(DEFAULT_AVATAR);
    expect(resolveAvatarUrl(undefined)).toBe(DEFAULT_AVATAR);
    expect(resolveAvatarUrl("")).toBe(DEFAULT_AVATAR);
    expect(resolveAvatarUrl("   ")).toBe(DEFAULT_AVATAR);
    expect(DEFAULT_AVATAR).toBe("/assets/avatars/man.png");
  });

  it("rejects invalid image URLs and never returns them", () => {
    expect(isUsableAvatarUrl("javascript:alert(1)")).toBe(false);
    expect(isUsableAvatarUrl("not a url")).toBe(false);
    expect(resolveAvatarUrl("javascript:alert(1)")).toBe(DEFAULT_AVATAR);
    expect(resolveAvatarUrl("not a url")).toBe(DEFAULT_AVATAR);
  });

  it("keeps valid URLs, paths and data URIs", () => {
    expect(resolveAvatarUrl("https://cdn.example.com/a.png")).toBe(
      "https://cdn.example.com/a.png",
    );
    expect(resolveAvatarUrl("/media/avatars/me.png")).toBe("/media/avatars/me.png");
    expect(resolveAvatarUrl("data:image/png;base64,AAAA")).toBe(
      "data:image/png;base64,AAAA",
    );
  });

  it("recognizes both built-in avatars and nothing else", () => {
    expect(BUILT_IN_AVATARS).toHaveLength(2);
    expect(presetForAvatar("/assets/avatars/man.png")).toBe("/assets/avatars/man.png");
    expect(presetForAvatar("/assets/avatars/woman.png")).toBe("/assets/avatars/woman.png");
    // Uploaded preset files keep their base name in the media URL.
    expect(presetForAvatar("https://api.example.com/media/avatars/man_abc.png")).toBe(
      "/assets/avatars/man.png",
    );
    expect(presetForAvatar("https://api.example.com/media/avatars/woman_xyz.png")).toBe(
      "/assets/avatars/woman.png",
    );
    // Custom uploads match nothing.
    expect(presetForAvatar("https://api.example.com/media/avatars/avatar.jpg")).toBeNull();
    expect(presetForAvatar(null)).toBeNull();
  });
});
