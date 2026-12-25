import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import AvatarSelectionModal from "@/components/Profile/AvatarSelectionModal";
import { AppStateProvider } from "@/lib/app-state";
import { LocaleProvider } from "@/lib/i18n/client";
import { getMessages } from "@/lib/i18n/messages";
import type { User } from "@/types/auth";

const t = getMessages("fa");
const WAIT = { timeout: 15_000 };

vi.setConfig({ testTimeout: 30_000 });

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: 7,
    phone: "09120000000",
    full_name: "Test User",
    avatar: null,
    ...overrides,
  };
}

function renderModal(
  user: User,
  onChangePicture = vi.fn(),
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  const onOpenChange = vi.fn();

  render(
    <QueryClientProvider client={queryClient}>
      <LocaleProvider locale="fa" messages={t}>
        <AppStateProvider>
          <AvatarSelectionModal
            open
            user={user}
            onOpenChange={onOpenChange}
            onChangePicture={onChangePicture}
          />
        </AppStateProvider>
      </LocaleProvider>
    </QueryClientProvider>,
  );

  return { onOpenChange, onChangePicture, queryClient };
}

function stubFetch() {
  const fetchMock = vi.fn().mockImplementation(async (url: string | URL | Request) => {
    const target = String(url);
    if (target.endsWith(".png")) {
      return new Response(new ArrayBuffer(8), { status: 200 });
    }
    return new Response(
      JSON.stringify({ id: 7, phone: "09120000000", full_name: "Test User", avatar: "/media/man.png" }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  document.cookie = "csrftoken=test-csrf";
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("AvatarSelectionModal", () => {
  it("shows the default avatar when the user has no picture", async () => {
    stubFetch();
    renderModal(makeUser({ avatar: null }));

    const images = Array.from(document.querySelectorAll("img"));
    const main = images.find((img) => img.getAttribute("width") === "132");
    expect(main?.getAttribute("src")).toBe("/assets/avatars/man.png");
  });

  it("marks the currently selected built-in avatar and uploads the other one", async () => {
    const fetchMock = stubFetch();
    // The user previously picked the woman preset (uploaded file keeps its name).
    renderModal(makeUser({ avatar: "https://api.example.com/media/avatars/woman_1.png" }));

    const womanButton = screen.getByRole("button", { name: t.profileAvatarWoman });
    const manButton = screen.getByRole("button", { name: t.profileAvatarMan });
    expect(womanButton).toHaveAttribute("aria-pressed", "true");
    expect(manButton).toHaveAttribute("aria-pressed", "false");

    const user = userEvent.setup();
    await user.click(manButton);

    // The preset is fetched as a file and uploaded through PATCH /api/auth/me/.
    await waitFor(() => expect(fetchMock).toHaveBeenCalled(), WAIT);
    const patchCall = fetchMock.mock.calls.find(
      ([url, init]) =>
        String(url).includes("/api/auth/me") &&
        (init as RequestInit | undefined)?.method === "PATCH",
    );
    expect(patchCall).toBeDefined();
    const init = (patchCall as unknown[])[1] as RequestInit;
    expect(init.body).toBeInstanceOf(FormData);
    const form = init.body as FormData;
    expect(form.get("avatar")).toBeInstanceOf(Blob);
    expect(String((form.get("avatar") as File).name)).toBe("man.png");
  });

  it("opens the crop modal through the change-picture action", async () => {
    stubFetch();
    const { onChangePicture, onOpenChange } = renderModal(makeUser());
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: t.profileChangePicture }));

    expect(onChangePicture).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
