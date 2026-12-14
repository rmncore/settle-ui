import { act, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { RollingNumber, toGlyphs } from "./rolling-number";

const usd: Intl.NumberFormatOptions = { style: "currency", currency: "USD" };

const columns = (el: HTMLElement) =>
  Array.from(el.querySelectorAll<HTMLElement>("[data-digit-column]"));

describe("toGlyphs", () => {
  it("keys integer digits by place from the decimal point", () => {
    const parts = new Intl.NumberFormat("en-US", usd).formatToParts(1299.5);
    const glyphs = toGlyphs(parts);
    expect(glyphs.map((g) => g.key)).toEqual([
      "s-currency-i6",
      "d-i5",
      "s-group-i4",
      "d-i3",
      "d-i2",
      "d-i1",
      "s-decimal-f0",
      "d-f1",
      "d-f2",
    ]);
  });
});

describe("RollingNumber", () => {
  it("exposes the formatted value as accessible text", () => {
    const { container } = render(<RollingNumber value={1299} format={usd} locale="en-US" />);
    const expected = new Intl.NumberFormat("en-US", usd).format(1299);
    expect(container.querySelector(".sr-only")).toHaveTextContent(expected);
    expect(container.textContent?.startsWith(expected)).toBe(true);
  });

  it("hides the visual layer and uses tabular figures", () => {
    const { container } = render(<RollingNumber value={42} locale="en-US" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass("tabular-nums");
    expect(container.querySelector("[data-rolling-visual]")).toHaveAttribute("aria-hidden", "true");
  });

  it("targets each column at its digit", () => {
    const { container } = render(<RollingNumber value={407} locale="en-US" />);
    expect(columns(container).map((c) => c.dataset.digit)).toEqual(["4", "0", "7"]);
  });

  it("keeps unchanged columns as the same DOM nodes", () => {
    const { container, rerender } = render(<RollingNumber value={128} locale="en-US" />);
    const before = columns(container);
    rerender(<RollingNumber value={129} locale="en-US" />);
    const after = columns(container);
    expect(after[0]).toBe(before[0]);
    expect(after[1]).toBe(before[1]);
    expect(after[2]).toBe(before[2]);
    expect(after[2]!.dataset.digit).toBe("9");
  });

  it("adds a column on 999 → 1000 and preserves the units column", () => {
    const { container, rerender } = render(<RollingNumber value={999} locale="en-US" />);
    const unitsBefore = columns(container).at(-1);
    rerender(<RollingNumber value={1000} locale="en-US" />);
    const live = columns(container).filter((c) => c.dataset.digit !== undefined);
    expect(live.at(-1)).toBe(unitsBefore);
    expect(container.querySelector(".sr-only")).toHaveTextContent("1,000");
  });

  it("drops the digit strips immediately when reduced motion turns on", () => {
    const { container } = render(<RollingNumber value={42} locale="en-US" />);
    expect(columns(container).length).toBeGreaterThan(0);
    act(() => mockMatchMedia((q) => q.includes("prefers-reduced-motion: reduce")));
    // Same mounted component: the old strips must not linger as "exiting" children.
    expect(columns(container)).toHaveLength(0);
    expect(container.querySelector("[data-rolling-static]")).toHaveTextContent("42");
    act(() => mockMatchMedia((q) => q.includes("hover: hover")));
  });

  it("renders plain text without strips under reduced motion", () => {
    mockMatchMedia((q) => q.includes("prefers-reduced-motion: reduce"));
    const { container } = render(<RollingNumber value={1299} format={usd} locale="en-US" />);
    expect(columns(container)).toHaveLength(0);
    expect(container.querySelector("[data-rolling-static]")).toHaveTextContent("$1,299.00");
    mockMatchMedia((q) => q.includes("hover: hover"));
  });
});
