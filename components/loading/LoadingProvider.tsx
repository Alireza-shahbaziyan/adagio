"use client";

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";

import LoadingOverlay from "./LoadingOverlay";

interface LoadingContextType {
  isLoading: boolean;
  startLoading: () => void;
  stopLoading: () => void;
}

const LoadingContext = createContext<LoadingContextType | null>(null);

export function useLoadingContext(): LoadingContextType {
  const context = useContext(LoadingContext);

  if (!context) {
    throw new Error("useLoadingContext must be used within LoadingProvider");
  }

  return context;
}

/** The navigation overlay appears only after this delay — very fast transitions never flash. */
const NAVIGATION_DELAY_MS = 150;
/** Once visible, the overlay stays at least this long to avoid flicker. */
const MIN_VISIBLE_MS = 300;
/** Failsafe so failed or cancelled navigations can never leave the overlay stuck. */
const MAX_VISIBLE_MS = 8_000;

/**
 * Reports App Router navigation completion (pathname or query changes) so the
 * overlay can be released. Kept in a tiny child so `useSearchParams` stays
 * inside a Suspense boundary and static rendering is preserved.
 */
function NavigationWatcher({
  onNavigationSettled,
}: {
  onNavigationSettled: () => void;
}) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const latestRef = useRef({ pathname, search });

  useEffect(() => {
    const previous = latestRef.current;
    if (previous.pathname === pathname && previous.search === search) return;
    latestRef.current = { pathname, search };
    onNavigationSettled();
  }, [pathname, search, onNavigationSettled]);

  return null;
}

export default function LoadingProvider({ children }: { children: ReactNode }) {
  const [isVisible, setIsVisible] = useState(false);

  const visibleRef = useRef(false);
  const depthRef = useRef(0);
  const navigationSlotRef = useRef(false);
  const navigationPendingRef = useRef(false);
  const shownAtRef = useRef(0);
  const startTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failsafeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const commitHide = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (failsafeTimerRef.current) clearTimeout(failsafeTimerRef.current);
    hideTimerRef.current = null;
    failsafeTimerRef.current = null;
    if (visibleRef.current) {
      visibleRef.current = false;
      setIsVisible(false);
    }
  }, []);

  /** Releases every loading source at once (failsafe / unmount). */
  const forceStop = useCallback(() => {
    if (startTimerRef.current) clearTimeout(startTimerRef.current);
    startTimerRef.current = null;
    depthRef.current = 0;
    navigationSlotRef.current = false;
    navigationPendingRef.current = false;
    commitHide();
  }, [commitHide]);

  const reveal = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = null;
    if (!visibleRef.current) {
      visibleRef.current = true;
      shownAtRef.current = Date.now();
      setIsVisible(true);
      if (failsafeTimerRef.current) clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = setTimeout(forceStop, MAX_VISIBLE_MS);
    }
  }, [forceStop]);

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (depthRef.current > 0) return;

    const remaining = Math.max(0, MIN_VISIBLE_MS - (Date.now() - shownAtRef.current));
    hideTimerRef.current = setTimeout(() => {
      hideTimerRef.current = null;
      if (depthRef.current === 0) commitHide();
    }, remaining);
  }, [commitHide]);

  const startLoading = useCallback(() => {
    depthRef.current += 1;
    reveal();
  }, [reveal]);

  const stopLoading = useCallback(() => {
    depthRef.current = Math.max(0, depthRef.current - 1);
    scheduleHide();
  }, [scheduleHide]);

  /** Schedules the (delayed) overlay for an App Router navigation. */
  const scheduleNavigationLoading = useCallback(() => {
    if (navigationPendingRef.current || navigationSlotRef.current) return;
    navigationPendingRef.current = true;
    if (startTimerRef.current) clearTimeout(startTimerRef.current);
    startTimerRef.current = setTimeout(() => {
      startTimerRef.current = null;
      if (!navigationPendingRef.current) return;
      navigationPendingRef.current = false;
      navigationSlotRef.current = true;
      depthRef.current += 1;
      reveal();
    }, NAVIGATION_DELAY_MS);
  }, [reveal]);

  /** A navigation finished (or the route settled) — release its loading slot. */
  const onNavigationSettled = useCallback(() => {
    if (startTimerRef.current) clearTimeout(startTimerRef.current);
    startTimerRef.current = null;
    navigationPendingRef.current = false;
    if (navigationSlotRef.current) {
      navigationSlotRef.current = false;
      stopLoading();
    }
  }, [stopLoading]);

  // Navigation sources: internal link clicks, router.push/replace (history)
  // and browser back/forward. All listeners are cleaned up on unmount.
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as HTMLElement | null)?.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const target = anchor.getAttribute("target");
      if ((target && target !== "_self") || anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) {
        return;
      }

      scheduleNavigationLoading();
    };

    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;

    const patchedPushState: History["pushState"] = function (
      this: History,
      data,
      unused,
      url,
    ) {
      originalPushState.call(this, data, unused, url);
      scheduleNavigationLoading();
    };
    const patchedReplaceState: History["replaceState"] = function (
      this: History,
      data,
      unused,
      url,
    ) {
      originalReplaceState.call(this, data, unused, url);
      scheduleNavigationLoading();
    };

    const handlePopState = () => scheduleNavigationLoading();

    document.addEventListener("click", handleClick);
    window.addEventListener("popstate", handlePopState);
    window.history.pushState = patchedPushState;
    window.history.replaceState = patchedReplaceState;

    return () => {
      document.removeEventListener("click", handleClick);
      window.removeEventListener("popstate", handlePopState);
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
    };
  }, [scheduleNavigationLoading]);

  // Final cleanup of timers on unmount.
  useEffect(() => {
    return () => {
      if (startTimerRef.current) clearTimeout(startTimerRef.current);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (failsafeTimerRef.current) clearTimeout(failsafeTimerRef.current);
    };
  }, []);

  const value = useMemo(
    () => ({ isLoading: isVisible, startLoading, stopLoading }),
    [isVisible, startLoading, stopLoading],
  );

  return (
    <LoadingContext.Provider value={value}>
      {children}
      <Suspense fallback={null}>
        <NavigationWatcher onNavigationSettled={onNavigationSettled} />
      </Suspense>
      <LoadingOverlay visible={isVisible} />
    </LoadingContext.Provider>
  );
}
