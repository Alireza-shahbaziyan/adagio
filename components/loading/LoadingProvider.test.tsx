/* eslint-disable @next/next/no-html-link-for-pages --
   these raw anchors are the exact surface the provider intercepts. */
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LoadingProvider, { useLoadingContext } from "@/components/loading/LoadingProvider";
import useLoading from "@/hooks/useLoading";
import { LocaleProvider } from "@/lib/i18n/client";
import { getMessages } from "@/lib/i18n/messages";

vi.setConfig({ testTimeout: 30_000 });

const nav = vi.hoisted(() => ({ pathname: "/", search: "" }));

vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(nav.search),
}));

function Probe() {
  const { isLoading, startLoading, stopLoading } = useLoadingContext();
  return (
    <div>
      <span data-testid="state">{isLoading ? "on" : "off"}</span>
      <button type="button" onClick={startLoading}>start</button>
      <button type="button" onClick={stopLoading}>stop</button>
      <a href="/internal-target">about</a>
      <a href="https://external.example/page">external</a>
      <a href="/file.pdf" download>download</a>
      <a href="/internal-target" target="_blank">new tab</a>
    </div>
  );
}

function Harness({
  deferred,
  onReady,
  shouldFail,
}: {
  deferred?: Array<() => void>;
  onReady?: (run: (count: number) => Promise<void>) => void;
  shouldFail?: boolean;
}) {
  const { withLoading } = useLoading();

  onReady?.((count) =>
    withLoading(() =>
      Promise.all(
        Array.from({ length: count }, (_, index) =>
          new Promise<void>((resolve, reject) => {
            if (shouldFail && index === 0) {
              reject(new Error("boom"));
              return;
            }
            deferred?.push(resolve);
          }),
        ),
      ).then(() => undefined),
    ),
  );

  return <Probe />;
}

function renderProvider(
  props: Partial<Parameters<typeof Harness>[0]> = {},
) {
  const tree = (extra: React.ReactNode) => (
    <LocaleProvider locale="fa" messages={getMessages("fa")}>
      <LoadingProvider>
        {extra}
      </LoadingProvider>
    </LocaleProvider>
  );

  const result = render(tree(<Harness {...props} />));
  return {
    ...result,
    rerender: () => result.rerender(tree(<Harness {...props} />)),
    state: () => screen.getByTestId("state").textContent,
  };
}

/** Simulates the App Router settling on a new location. */
function settleNavigation(rerender: () => void, path: string, search = "") {
  nav.pathname = path;
  nav.search = search;
  rerender();
}

beforeEach(() => {
  nav.pathname = "/";
  nav.search = "";
});

afterEach(() => {
  vi.useRealTimers();
});

describe("LoadingProvider", () => {
  it("shows and hides the overlay for manual operations", async () => {
    const { state } = renderProvider();
    expect(state()).toBe("off");

    await userEvent.click(screen.getByRole("button", { name: "start" }));
    expect(state()).toBe("on");
    expect(screen.getByRole("status")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "stop" }));
    await waitFor(() => expect(state()).toBe("off"));
  });

  it("keeps the overlay up until every concurrent operation settles", async () => {
    const deferred: Array<() => void> = [];
    let run: ((count: number) => Promise<void>) | null = null;
    const { state } = renderProvider({
      deferred,
      onReady: (fn) => {
        run = fn;
      },
    });

    let operations!: Promise<void>;
    await act(async () => {
      operations = run!(2);
    });
    expect(state()).toBe("on");
    expect(deferred).toHaveLength(2);

    // First operation settles — the second still holds the overlay.
    deferred[0]();
    await waitFor(() => expect(state()).toBe("on"));

    deferred[1]();
    await operations;
    await waitFor(() => expect(state()).toBe("off"));
  });

  it("propagates errors from withLoading and still restores the idle state", async () => {
    let run: ((count: number) => Promise<void>) | null = null;
    const { state } = renderProvider({
      shouldFail: true,
      onReady: (fn) => {
        run = fn;
      },
    });

    await expect(run!(1)).rejects.toThrow("boom");
    await waitFor(() => expect(state()).toBe("off"));
  });

  it("shows the overlay for internal link clicks once navigation is slow", async () => {
    const { state } = renderProvider();

    await userEvent.click(screen.getByRole("link", { name: "about" }));
    // Delayed start — not visible immediately.
    expect(state()).toBe("off");
    await waitFor(() => expect(state()).toBe("on"), { timeout: 10_000 });
  });

  it("never flashes the overlay for very fast navigations", async () => {
    const { state, rerender } = renderProvider();

    await userEvent.click(screen.getByRole("link", { name: "about" }));
    // The router settles before the delayed-start window elapses.
    settleNavigation(rerender, "/internal-target");

    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(state()).toBe("off");
  });

  it("ignores clicks that do not navigate", async () => {
    const { state } = renderProvider();

    await userEvent.click(screen.getByRole("link", { name: "external" }));
    await userEvent.click(screen.getByRole("link", { name: "download" }));
    await userEvent.click(screen.getByRole("link", { name: "new tab" }));
    await new Promise((resolve) => setTimeout(resolve, 400));

    expect(state()).toBe("off");
  });

  it("supports router.push() navigations and releases on settle", async () => {
    const { state, rerender } = renderProvider();

    // router.push() goes through window.history.pushState on the App Router.
    window.history.pushState({}, "", "/products");

    await waitFor(() => expect(state()).toBe("on"), { timeout: 10_000 });

    settleNavigation(rerender, "/products");
    await waitFor(() => expect(state()).toBe("off"), { timeout: 10_000 });
  });

  it("releases the overlay when a query-only navigation settles", async () => {
    const { state, rerender } = renderProvider();

    window.history.pushState({}, "", "/products?status=x");
    await waitFor(() => expect(state()).toBe("on"), { timeout: 10_000 });

    settleNavigation(rerender, "/products", "status=x");
    await waitFor(() => expect(state()).toBe("off"), { timeout: 10_000 });
  });

  it("never leaves the overlay stuck when navigation fails", () => {
    vi.useFakeTimers();
    const { state } = renderProvider();

    window.history.pushState({}, "", "/about");
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(state()).toBe("on");

    // The route never settles (failed/cancelled navigation): the failsafe
    // must release the overlay.
    act(() => {
      vi.advanceTimersByTime(9_000);
    });
    expect(state()).toBe("off");
  });
});
