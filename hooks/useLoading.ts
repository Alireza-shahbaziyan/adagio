
"use client";

import { useCallback } from "react";
import { useLoadingContext } from "@/components/loading/LoadingProvider";

export default function useLoading() {
  const { startLoading, stopLoading, isLoading } =
    useLoadingContext();

  const withLoading = useCallback(
    async <T,>(callback: () => Promise<T>): Promise<T> => {
      startLoading();

      try {
        return await callback();
      } finally {
        stopLoading();
      }
    },
    [startLoading, stopLoading]
  );

  return {
    isLoading,
    startLoading,
    stopLoading,
    withLoading,
  };
}
