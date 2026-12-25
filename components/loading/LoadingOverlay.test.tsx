import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import LoadingOverlay from "@/components/loading/LoadingOverlay";
import { LocaleProvider } from "@/lib/i18n/client";
import { getMessages } from "@/lib/i18n/messages";

// Heavy motion/next-image modules need headroom on loaded CI runners.
vi.setConfig({ testTimeout: 30_000 });
const WAIT = { timeout: 15_000 };

const motionState = vi.hoisted(() => ({ reduced: false }));

vi.mock("motion/react", async (importOriginal) => {
  const original = await importOriginal<typeof import("motion/react")>();
  return {
    ...original,
    useReducedMotion: () => motionState.reduced,
  };
});

function renderOverlay(visible: boolean) {
  return render(
    <LocaleProvider locale="fa" messages={getMessages("fa")}>
      <LoadingOverlay visible={visible} />
    </LocaleProvider>,
  );
}

describe("LoadingOverlay", () => {
  it("renders the Jolfa logo inside the animated ring when visible", async () => {
    motionState.reduced = false;
    renderOverlay(true);

    const overlay = screen.getByRole("status");
    expect(overlay).toHaveAttribute("aria-busy", "true");

    await waitFor(() => expect(overlay.querySelector("img")).not.toBeNull(), WAIT);
    expect(overlay.querySelector("img")).toHaveAttribute(
      "src",
      expect.stringContaining("jolfa-blue-avatar-non-bg.png"),
    );

    // The ring spins unless the user prefers reduced motion.
    expect(overlay.querySelector('[data-motion="animated"]')).not.toBeNull();
    // Accessible loading text for screen readers.
    expect(overlay).toHaveTextContent(getMessages("fa").loading);
  });

  it("renders nothing when not visible", () => {
    renderOverlay(false);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("disables the ring animation for prefers-reduced-motion", () => {
    motionState.reduced = true;
    renderOverlay(true);

    expect(screen.getByRole("status").querySelector('[data-motion="reduced"]')).not.toBeNull();
  });
});
