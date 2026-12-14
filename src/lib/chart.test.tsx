import { describe, expect, it } from "vitest";
import { formatCompact, niceMax, ticks } from "./chart";

describe("chart helpers", () => {
  it("niceMax rounds up to 1/2/2.5/5 × 10ⁿ", () => {
    expect(niceMax(0)).toBe(1);
    expect(niceMax(87)).toBe(100);
    expect(niceMax(1800)).toBe(2000);
    expect(niceMax(2300)).toBe(2500);
    expect(niceMax(4100)).toBe(5000);
  });
  it("ticks are evenly spaced from 0", () => {
    expect(ticks(100)).toEqual([0, 25, 50, 75, 100]);
  });
  it("formats compactly", () => {
    expect(formatCompact(12500)).toBe("12.5K");
  });
});
