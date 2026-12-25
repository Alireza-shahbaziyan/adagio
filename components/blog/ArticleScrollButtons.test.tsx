import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";

import ArticleScrollButtons from "@/components/blog/ArticleScrollButtons";
import { LocaleProvider } from "@/lib/i18n/client";
import { getMessages } from "@/lib/i18n/messages";

function withI18n(ui: ReactElement) {
  return (
    <LocaleProvider locale="fa" messages={getMessages("fa")}>
      {ui}
    </LocaleProvider>
  );
}

const messages = getMessages("fa");

function setScrollState({
  scrollY = 0,
  innerHeight = 600,
  scrollHeight = 3000,
}: {
  scrollY?: number;
  innerHeight?: number;
  scrollHeight?: number;
}) {
  Object.defineProperty(window, "scrollY", {
    value: scrollY,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(window, "innerHeight", {
    value: innerHeight,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(document.documentElement, "scrollHeight", {
    value: scrollHeight,
    configurable: true,
    writable: true,
  });
}

async function flushScroll() {
  await act(async () => {
    fireEvent.scroll(window);
    await new Promise((resolve) => setTimeout(resolve, 40));
  });
}

const scrollToMock = vi.fn();
const matchMediaMock = vi.fn();

beforeEach(() => {
  scrollToMock.mockClear();
  matchMediaMock.mockReset();
  matchMediaMock.mockReturnValue({ matches: false });

  vi.stubGlobal("scrollTo", scrollToMock);
  vi.stubGlobal("matchMedia", matchMediaMock);

  setScrollState({});
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ArticleScrollButtons", () => {
  it("hides scroll-to-top at the top and scrolls smoothly to the bottom", async () => {
    render(withI18n(<ArticleScrollButtons />));

    expect(
      screen.queryByRole("button", { name: messages.blogScrollTop }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: messages.blogScrollBottom }),
    );

    await act(async () => {});

    expect(scrollToMock).toHaveBeenCalledWith({
      top: 3000,
      behavior: "smooth",
    });
  });

  it("shows scroll-to-top after scrolling down and scrolls back smoothly", async () => {
    render(withI18n(<ArticleScrollButtons />));

    setScrollState({ scrollY: 900 });
    await flushScroll();

    const upButton = screen.getByRole("button", {
      name: messages.blogScrollTop,
    });
    expect(upButton).toBeInTheDocument();

    fireEvent.click(upButton);

    expect(scrollToMock).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    });
  });

  it("hides scroll-to-bottom when the bottom is already reached", async () => {
    render(withI18n(<ArticleScrollButtons />));

    setScrollState({ scrollY: 2400, innerHeight: 600 });
    await flushScroll();

    expect(
      screen.queryByRole("button", { name: messages.blogScrollBottom }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: messages.blogScrollTop }),
    ).toBeInTheDocument();
  });

  it("renders no buttons for short articles that need no scrolling", async () => {
    setScrollState({ scrollHeight: 500, innerHeight: 900 });
    render(withI18n(<ArticleScrollButtons />));

    expect(
      screen.queryByRole("button", { name: messages.blogScrollTop }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: messages.blogScrollBottom }),
    ).not.toBeInTheDocument();
  });

  it("respects reduced-motion preferences", () => {
    matchMediaMock.mockReturnValue({ matches: true });
    render(withI18n(<ArticleScrollButtons />));

    fireEvent.click(
      screen.getByRole("button", { name: messages.blogScrollBottom }),
    );

    expect(scrollToMock).toHaveBeenCalledWith({
      top: 3000,
      behavior: "auto",
    });
  });
});
