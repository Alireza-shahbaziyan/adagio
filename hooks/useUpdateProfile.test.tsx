import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useUpdateAvatar } from "@/hooks/useUpdateProfile";
import { queryKeys } from "@/lib/queryKeys";
import type { User } from "@/types/auth";

const WAIT = { timeout: 10_000 };

function makeUser(avatar: string | null): User {
  return { id: 7, phone: "09120000000", full_name: "Test User", avatar };
}

beforeEach(() => {
  document.cookie = "csrftoken=test-csrf";
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useUpdateAvatar", () => {
  it("uploads via multipart PATCH and shares the fresh user immediately", async () => {
    const updated = makeUser("https://api.example.com/media/avatars/man.png");
    const fetchMock = vi.fn().mockImplementation(async () =>
      new Response(JSON.stringify(updated), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const queryClient = new QueryClient();
    queryClient.setQueryData<User | null>(queryKeys.checkAuth, makeUser(null));

    const { result } = renderHook(() => useUpdateAvatar(), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    });

    result.current.mutate({ file: new Blob(["x"], { type: "image/jpeg" }), fileName: "man.png" });

    await waitFor(() => expect(result.current.isSuccess).toBe(true), WAIT);

    // Every consumer (Navbar, profile, menus) sees the new avatar at once.
    expect(queryClient.getQueryData<User | null>(queryKeys.checkAuth)?.avatar).toBe(
      updated.avatar,
    );

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toContain("/api/auth/me");
    expect(init.method).toBe("PATCH");
    expect(init.body).toBeInstanceOf(FormData);
  });
});
