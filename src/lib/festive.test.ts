import { describe, expect, it } from "vitest";
import { festiveScript, festiveYear, INTRO_LENGTH, MIDNIGHT } from "./festive";
import { BURST_LIFE, bursts, sparkAt, starRadius } from "./fireworks";

describe("festiveYear", () => {
  it("welcomes the coming year in December and the current one in January", () => {
    expect(festiveYear(new Date(2026, 11, 10))).toBe(2027);
    expect(festiveYear(new Date(2026, 11, 31, 23, 59))).toBe(2027);
    expect(festiveYear(new Date(2027, 0, 1))).toBe(2027);
    expect(festiveYear(new Date(2027, 0, 6, 23, 59))).toBe(2027);
  });

  it("is null outside the season", () => {
    expect(festiveYear(new Date(2026, 11, 9, 23, 59))).toBeNull();
    expect(festiveYear(new Date(2027, 0, 7))).toBeNull();
    expect(festiveYear(new Date(2026, 6, 1))).toBeNull();
  });
});

describe("festiveScript", () => {
  it("is valid code that can sit inside a script tag", () => {
    expect(() => new Function(festiveScript())).not.toThrow();
    expect(festiveScript()).not.toContain("</");
  });
});

describe("fireworks", () => {
  it("have faded by the time the intro ends", () => {
    const last = Math.max(...bursts.map((b) => b.at));
    expect(MIDNIGHT + last + BURST_LIFE).toBeLessThanOrEqual(INTRO_LENGTH);
  });

  it("start every spark at the centre of its burst", () => {
    const start = sparkAt(bursts[1], 7, 1, 0);
    expect(Math.hypot(start.x, start.y)).toBe(0);
  });

  it("shape a star burst with a tip at the top and a notch beside it", () => {
    expect(starRadius(-Math.PI / 2)).toBeCloseTo(1);
    expect(starRadius(-Math.PI / 2 + Math.PI / 5)).toBeCloseTo(0.42);
    expect(starRadius(-Math.PI / 2 + (Math.PI * 2) / 5)).toBeCloseTo(1);
  });
});
