import { describe, expect, it } from "vitest";

import { formatDate } from "./formatDate";

describe("formatDate", () => {
  it("formats Jalali backend dates through their Gregorian equivalent", () => {
    const expected = new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date("2026-08-08T07:41:11.000Z"));

    expect(formatDate("1405-05-17T11:11:11+03:25:44")).toBe(
      expected,
    );
  });

  it("never renders an invalid date", () => {
    expect(formatDate("not-a-date")).toBe("تاریخ نامشخص");
    expect(formatDate(null)).toBe("تاریخ نامشخص");
  });
});
