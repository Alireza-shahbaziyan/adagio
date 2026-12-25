import { describe, expect, it } from "vitest";

import {
  clampCrop,
  coverScale,
  cropSourceRect,
  MAX_ZOOM,
  MIN_ZOOM,
} from "@/lib/imageCrop";

describe("profile picture crop geometry", () => {
  it("covers the viewport with the image at zoom 1", () => {
    expect(coverScale(1000, 500, 300)).toBeCloseTo(0.6);
    expect(coverScale(500, 1000, 300)).toBeCloseTo(0.6);
  });

  it("keeps zoom within bounds and offsets inside the image", () => {
    const crop = clampCrop(
      { x: 9999, y: -9999, zoom: 99 },
      1000,
      500,
      300,
    );
    expect(crop.zoom).toBe(MAX_ZOOM);
    // At max zoom the displayed width (1000 * 0.6 * 4 = 2400) allows ±1050px,
    // the displayed height (1200) allows ±450px.
    expect(crop.x).toBe(1050);
    expect(crop.y).toBe(-450);

    const low = clampCrop({ x: 0, y: 0, zoom: 0.1 }, 1000, 500, 300);
    expect(low.zoom).toBe(MIN_ZOOM);
  });

  it("computes the visible square for the centered crop", () => {
    const rect = cropSourceRect({ x: 0, y: 0, zoom: 1 }, 1000, 500, 300);
    // 300px viewport at cover scale 0.6 → 500px source square, centered.
    expect(rect.sw).toBeCloseTo(500);
    expect(rect.sh).toBeCloseTo(500);
    expect(rect.sx).toBeCloseTo(250);
    expect(rect.sy).toBeCloseTo(0);
  });

  it("moves the source window opposite to the pan offset", () => {
    const rect = cropSourceRect({ x: 60, y: 0, zoom: 1 }, 1000, 500, 300);
    // Panning the image right shows more of the left side of the source.
    expect(rect.sx).toBeCloseTo(150);
  });
});
