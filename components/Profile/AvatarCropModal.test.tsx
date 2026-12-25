import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import AvatarCropModal from "@/components/Profile/AvatarCropModal";
import { AppStateProvider } from "@/lib/app-state";
import { LocaleProvider } from "@/lib/i18n/client";
import { getMessages } from "@/lib/i18n/messages";

const t = getMessages("fa");
const WAIT = { timeout: 15_000 };

vi.setConfig({ testTimeout: 30_000 });

const cropModule = vi.hoisted(() => ({ cropped: new Blob(["x"], { type: "image/jpeg" }) }));

vi.mock("@/lib/imageCrop", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/imageCrop")>();
  return {
    ...original,
    createCroppedImage: vi.fn(async () => cropModule.cropped),
  };
});

class FakeImage {
  naturalWidth = 800;
  naturalHeight = 600;
  width = 800;
  height = 600;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(_value: string) {
    setTimeout(() => this.onload?.(), 0);
  }
}

function renderModal() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  const onOpenChange = vi.fn();
  const onUploaded = vi.fn();

  render(
    <QueryClientProvider client={queryClient}>
      <LocaleProvider locale="fa" messages={t}>
        <AppStateProvider>
          <AvatarCropModal open onOpenChange={onOpenChange} onUploaded={onUploaded} />
        </AppStateProvider>
      </LocaleProvider>
    </QueryClientProvider>,
  );

  return { onOpenChange, onUploaded };
}

function pickFile(file: File) {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(input, { target: { files: [file] } });
}

function stubFetch() {
  const fetchMock = vi.fn().mockImplementation(async () =>
    new Response(
      JSON.stringify({ id: 7, phone: "0912", full_name: "", avatar: "/media/a.jpg" }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    ),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  document.cookie = "csrftoken=test-csrf";
  vi.stubGlobal("Image", FakeImage);
  Object.assign(URL, {
    createObjectURL: vi.fn(() => "blob:mock"),
    revokeObjectURL: vi.fn(),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("AvatarCropModal", () => {
  it("rejects unsupported file types", async () => {
    stubFetch();
    renderModal();

    pickFile(new File(["x"], "note.txt", { type: "text/plain" }));

    expect(await screen.findByText(t.profileUploadTypeError, {}, WAIT)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t.profileCropSave })).toBeDisabled();
  });

  it("rejects oversized images", async () => {
    stubFetch();
    renderModal();

    const big = new File(["x"], "big.jpg", { type: "image/jpeg" });
    Object.defineProperty(big, "size", { value: 6 * 1024 * 1024 });
    pickFile(big);

    expect(await screen.findByText(t.profileUploadSizeError, {}, WAIT)).toBeInTheDocument();
  });

  it("crops and uploads only after save, then closes and reports success", async () => {
    const fetchMock = stubFetch();
    const { onOpenChange, onUploaded } = renderModal();
    const user = userEvent.setup();

    pickFile(new File(["x"], "me.jpg", { type: "image/jpeg" }));

    // The cropper appears once the image is loaded.
    expect(await screen.findByLabelText(t.profileCropArea, {}, WAIT)).toBeInTheDocument();
    expect(screen.getByText(t.profileCropPreview)).toBeInTheDocument();

    // Nothing uploaded yet.
    expect(
      fetchMock.mock.calls.filter(
        ([, init]) => (init as RequestInit | undefined)?.method === "PATCH",
      ),
    ).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: t.profileCropSave }));

    await waitFor(
      () =>
        expect(
          fetchMock.mock.calls.filter(
            ([, init]) => (init as RequestInit | undefined)?.method === "PATCH",
          ),
        ).toHaveLength(1),
      WAIT,
    );

    const init = fetchMock.mock.calls.find(
      ([, callInit]) => (callInit as RequestInit | undefined)?.method === "PATCH",
    )?.[1] as RequestInit;
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.body as FormData).get("avatar")).toBeInstanceOf(Blob);

    await waitFor(() => expect(onUploaded).toHaveBeenCalled(), WAIT);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("prevents duplicate uploads while one is in flight", async () => {
    const pending: { resolve?: (value: Response) => void } = {};
    const fetchMock = vi.fn().mockImplementation((url: string | URL | Request, init?: RequestInit) => {
      if (init?.method === "PATCH") {
        return new Promise<Response>((resolve) => {
          pending.resolve = resolve;
        });
      }
      return Promise.resolve(
        new Response(JSON.stringify({ id: 7, phone: "0912", full_name: "", avatar: null }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );
    });
    vi.stubGlobal("fetch", fetchMock);
    renderModal();
    const user = userEvent.setup();

    pickFile(new File(["x"], "me.jpg", { type: "image/jpeg" }));
    await screen.findByLabelText(t.profileCropArea, {}, WAIT);

    await user.click(screen.getByRole("button", { name: t.profileCropSave }));

    // While uploading the button shows progress and is disabled.
    await waitFor(
      () => expect(screen.getByRole("button", { name: t.profileUploading })).toBeDisabled(),
      WAIT,
    );
    fireEvent.click(screen.getByRole("button", { name: t.profileUploading }));
    expect(
      fetchMock.mock.calls.filter(
        ([, init]) => (init as RequestInit | undefined)?.method === "PATCH",
      ),
    ).toHaveLength(1);

    pending.resolve?.(
      new Response(JSON.stringify({ id: 7, phone: "0912", full_name: "", avatar: "x" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
  });
});
