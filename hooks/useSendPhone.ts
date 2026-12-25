"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";

import { loginApi } from "@/services/auth.service";
import { savePhoneNumber } from "@/lib/auth";
import { useI18n } from "@/lib/i18n/client";

export function useSendPhone() {
  const router = useRouter();
  const { href } = useI18n();
  const [isNavigating, startTransition] = useTransition();

  const mutation = useMutation({
    mutationFn: ({ phone }: { phone: string; next?: string | null }) =>
      loginApi({ phone }),

    onSuccess: (_, variables) => {
      savePhoneNumber(variables.phone);
      const next = variables.next;
      const query = next ? `?next=${encodeURIComponent(next)}` : "";

      startTransition(() => {
        router.push(href(`/login/${variables.phone}${query}`));
      });
    },

    onError: (error) => {
      console.error(error);
    },
  });

  return {
    sendPhone: mutation.mutate,
    /** Promise-based variant for callers that need to await completion. */
    sendPhoneAsync: mutation.mutateAsync,
    isPending: mutation.isPending || isNavigating,
    error: mutation.error,
  };
}
