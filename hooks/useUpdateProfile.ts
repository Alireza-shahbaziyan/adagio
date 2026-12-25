"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateMe, updateMyAvatar } from "@/services/auth.service";
import { queryKeys } from "@/lib/queryKeys";
import type { UpdateProfilePayload, User } from "@/types/auth";

function shareUpdatedUser(queryClient: ReturnType<typeof useQueryClient>, user: User) {
  // Share the fresh user with every consumer of useMe/useMembership
  // (Navbar, profile page, wishlist gating) immediately.
  queryClient.setQueryData<User | null>(queryKeys.checkAuth, user);
  queryClient.invalidateQueries({ queryKey: queryKeys.bootstrap });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateMe(payload),
    onSuccess: (user) => shareUpdatedUser(queryClient, user),
  });
}

/** Profile picture upload (`PATCH /api/auth/me/`, multipart `avatar`). */
export function useUpdateAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { file: Blob; fileName?: string }) =>
      updateMyAvatar(input),
    onSuccess: (user) => shareUpdatedUser(queryClient, user),
  });
}
