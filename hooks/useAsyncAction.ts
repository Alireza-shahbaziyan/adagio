"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Reusable async-action state for buttons that trigger async operations:
 * shows pending feedback while running, blocks duplicate invocations, and
 * always restores the idle state after success or failure. Works with any
 * button markup — just pass `isPending` to `disabled`/`aria-busy`.
 */
export default function useAsyncAction<A extends unknown[]>(
  action: (...args: A) => Promise<unknown>,
): {
  isPending: boolean;
  run: (...args: A) => Promise<void>;
} {
  const [isPending, setIsPending] = useState(false);
  const pendingRef = useRef(false);

  const run = useCallback(
    async (...args: A): Promise<void> => {
      if (pendingRef.current) return;
      pendingRef.current = true;
      setIsPending(true);

      try {
        await action(...args);
      } finally {
        pendingRef.current = false;
        setIsPending(false);
      }
    },
    [action],
  );

  return { isPending, run };
}
