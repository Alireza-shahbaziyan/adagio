import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import LoadingButton from "@/components/loading/LoadingButton";
import { LocaleProvider } from "@/lib/i18n/client";
import { getMessages } from "@/lib/i18n/messages";

const t = getMessages("en");

// The motion spinner module needs headroom on loaded CI runners.
vi.setConfig({ testTimeout: 30_000 });
const WAIT = { timeout: 15_000 };

function renderButton(props: Partial<Parameters<typeof LoadingButton>[0]> = {}) {
  return render(
    <LocaleProvider locale="en" messages={t}>
      <LoadingButton className="btn-primary custom-class" {...props}>
        {props.children ?? "Save"}
      </LoadingButton>
    </LocaleProvider>,
  );
}

function deferredAction() {
  const pending: { resolve?: () => void; reject?: (error: Error) => void } = {};
  const action = vi.fn(
    () =>
      new Promise<void>((resolve, reject) => {
        pending.resolve = resolve;
        pending.reject = reject;
      }),
  );
  return { action, pending };
}

describe("LoadingButton", () => {
  it("keeps the caller's styling while running and restores it afterwards", async () => {
    const { action, pending } = deferredAction();
    renderButton({ onClickAsync: action });

    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveClass("btn-primary", "custom-class");

    fireEvent.click(button);
    const busy = await screen.findByRole("button", { name: t.loading }, WAIT);
    expect(busy).toBeDisabled();
    expect(busy).toHaveAttribute("aria-busy", "true");
    expect(busy).toHaveClass("btn-primary", "custom-class");

    pending.resolve?.();
    await waitFor(
      () => expect(screen.getByRole("button", { name: "Save" })).not.toBeDisabled(),
      WAIT,
    );
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy");
  });

  it("prevents duplicate clicks while the operation is running", async () => {
    const { action, pending } = deferredAction();
    renderButton({ onClickAsync: action });

    const button = screen.getByRole("button", { name: "Save" });
    fireEvent.click(button);
    fireEvent.click(screen.getByRole("button", { name: t.loading }));
    fireEvent.click(screen.getByRole("button", { name: t.loading }));

    expect(action).toHaveBeenCalledTimes(1);

    pending.resolve?.();
    await waitFor(
      () => expect(screen.getByRole("button", { name: "Save" })).not.toBeDisabled(),
      WAIT,
    );
  });

  it("restores the original state after a failed operation", async () => {
    const { action, pending } = deferredAction();
    renderButton({ onClickAsync: action });

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    pending.reject?.(new Error("boom"));

    await waitFor(
      () => expect(screen.getByRole("button", { name: "Save" })).not.toBeDisabled(),
      WAIT,
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("supports externally controlled loading state", () => {
    const action = vi.fn(async () => {});
    const { rerender } = renderButton({ onClickAsync: action, loading: true });

    expect(screen.getByRole("button", { name: t.loading })).toBeDisabled();

    rerender(
      <LocaleProvider locale="en" messages={t}>
        <LoadingButton className="btn-primary" loading={false} onClickAsync={action}>
          Save
        </LoadingButton>
      </LocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Save" })).not.toBeDisabled();
  });

  it("ignores clicks while disabled without running the action", () => {
    const action = vi.fn(async () => {});
    renderButton({ onClickAsync: action, disabled: true });

    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(action).not.toHaveBeenCalled();
  });

  it("still supports plain synchronous onClick handlers", () => {
    const onClick = vi.fn();
    renderButton({ onClick });

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Save" })).not.toBeDisabled();
  });
});
