import { describe, expect, it } from "vitest";
import { nearestSlide, stepSlide, wraps } from "./carousel";

// Four slides 300px apart, as the component would measure them off the track.
const offsets = [0, 300, 600, 900];

describe("nearestSlide", () => {
  it("picks the slide a scroll position has settled on", () => {
    expect(nearestSlide(0, offsets)).toBe(0);
    expect(nearestSlide(600, offsets)).toBe(2);
  });

  it("rounds a part-way scroll to the closer slide", () => {
    expect(nearestSlide(140, offsets)).toBe(0);
    expect(nearestSlide(160, offsets)).toBe(1);
  });

  it("clamps past either end", () => {
    expect(nearestSlide(-50, offsets)).toBe(0);
    expect(nearestSlide(5000, offsets)).toBe(3);
  });

  it("has no slide to pick in an empty track", () => {
    expect(nearestSlide(0, [])).toBe(0);
  });
});

describe("stepSlide", () => {
  it("steps forwards and back", () => {
    expect(stepSlide(0, 6, 1, true, false)).toBe(1);
    expect(stepSlide(3, 6, -1, false, false)).toBe(2);
  });

  it("wraps to the first slide once the track has run out", () => {
    expect(stepSlide(4, 6, 1, false, true)).toBe(0);
  });

  it("wraps to the last slide when stepping back from the start", () => {
    expect(stepSlide(0, 6, -1, true, false)).toBe(5);
  });

  it("keeps going while the track still scrolls, even on its last slide", () => {
    // Slides 4 and 5 can share a scroll position, so the end of the track decides.
    expect(stepSlide(5, 6, 1, false, false)).toBe(5);
  });

  it("stays put with nothing to show", () => {
    expect(stepSlide(0, 0, 1, true, true)).toBe(0);
  });
});

describe("wraps", () => {
  it("spots the jump back to the start", () => {
    expect(wraps(4, 0, 1)).toBe(true);
    expect(wraps(0, 5, -1)).toBe(true);
  });

  it("leaves an ordinary step alone", () => {
    expect(wraps(1, 2, 1)).toBe(false);
    expect(wraps(2, 1, -1)).toBe(false);
    expect(wraps(5, 5, 1)).toBe(false);
  });
});
