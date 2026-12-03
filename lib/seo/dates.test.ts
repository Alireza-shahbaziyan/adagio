import { describe, expect, it } from "vitest";

import { isValidIsoDate, toGregorianIso } from "./dates";

describe("toGregorianIso", () => {
  it("converts Jalali datetimes to Gregorian ISO timestamps", () => {
    expect(
      toGregorianIso("1405-05-17T11:11:11+03:25:44"),
    ).toBe("2026-08-08T07:41:11.000Z");
    expect(
      toGregorianIso("1404-10-17T15:25:18+03:25:44"),
    ).toBe("2026-01-07T11:55:18.000Z");
  });

  it("converts Persian digits before parsing", () => {
    expect(
      toGregorianIso("۱۴۰۵-۰۵-۱۷T۱۱:۱۱:۱۱+03:25:44"),
    ).toBe("2026-08-08T07:41:11.000Z");
  });

  it("normalizes valid Gregorian timestamps", () => {
    expect(
      toGregorianIso("2026-11-23T15:26:31+03:30"),
    ).toBe("2026-11-23T11:56:31.000Z");
    expect(
      toGregorianIso("2026-11-01T16:07:15.403777+03:30"),
    ).toBe("2026-11-01T12:37:15.403Z");
  });

  it("returns null for empty or invalid values instead of inventing a date", () => {
    expect(toGregorianIso("")).toBeNull();
    expect(toGregorianIso(undefined)).toBeNull();
    expect(toGregorianIso("not-a-date")).toBeNull();
    expect(toGregorianIso("2026-02-31T10:00:00Z")).toBeNull();
    expect(toGregorianIso("1405-13-01T10:00:00Z")).toBeNull();
  });

  it("validates canonical ISO timestamps", () => {
    expect(isValidIsoDate("2026-08-08T07:41:11.000Z")).toBe(true);
    expect(isValidIsoDate("1405-05-17T11:11:11+03:25:44")).toBe(
      false,
    );
  });
});
