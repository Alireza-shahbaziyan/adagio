import { describe, expect, it } from "vitest";

import { LOCALES } from "../config";
import { getMessages } from "./index";

/** The complete About page content surface (task: multilingual /about). */
const ABOUT_KEYS = [
  "aboutHeroTitle",
  "aboutHeroSubtitle",
  "aboutHeroDescription",
  "aboutWhoTitle",
  "aboutWhoDescription",
  "aboutMissionTitle",
  "aboutMissionDescription",
  "aboutValue1Title",
  "aboutValue1Description",
  "aboutValue2Title",
  "aboutValue2Description",
  "aboutValue3Title",
  "aboutValue3Description",
  "aboutFeature1Title",
  "aboutFeature1Description",
  "aboutFeature2Title",
  "aboutFeature2Description",
  "aboutFeature3Title",
  "aboutFeature3Description",
  "aboutCtaTitle",
  "aboutCtaDescription",
  "aboutCtaButton",
] as const;

describe("message catalogs", () => {
  const baseKeys = Object.keys(getMessages("fa")).sort();

  it("keep identical key structures across all locales", () => {
    for (const locale of LOCALES) {
      expect(Object.keys(getMessages(locale)).sort(), locale).toEqual(baseKeys);
    }
  });

  it("contain no empty or whitespace-only translations", () => {
    for (const locale of LOCALES) {
      for (const [key, value] of Object.entries(getMessages(locale))) {
        expect(typeof value, `${locale}.${key}`).toBe("string");
        expect(value.trim(), `${locale}.${key}`).not.toBe("");
      }
    }
  });

  it("provide the complete About page copy in every locale", () => {
    for (const locale of LOCALES) {
      const messages = getMessages(locale);
      for (const key of ABOUT_KEYS) {
        expect(messages[key], `${locale}.${key}`).toBeTruthy();
      }
    }
  });
});
