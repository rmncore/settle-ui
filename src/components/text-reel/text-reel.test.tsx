import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { REEL_OPACITY, TextReel, lineOpacity } from "./text-reel";

const NOTES = [
  "Search now finds words inside scanned PDFs.",
  "Shared folders sync faster on large libraries.",
  "Pin any note to the top of its folder.",
  "Tables keep their column widths when pasted.",
  "Offline edits merge cleanly on reconnect.",
  "Fixed a crash when exporting notes with audio.",
];

const liveLines = (el: HTMLElement) =>
  Array.from(el.querySelectorAll<HTMLElement>("[data-reel-line]:not([aria-hidden])"));

afterEach(() => {
  mockMatchMedia((q) => q.includes("hover: hover"));
});

describe("lineOpacity", () => {
  it("is 1 for the newest line and falls with age to the oldest level", () => {
    const values = [0, 1, 2, 3].map((age) => lineOpacity(age, 4));
    expect(values[0]).toBe(1);
    expect(values[1]).toBe(REEL_OPACITY.recent);
    expect(values[3]).toBeCloseTo(REEL_OPACITY.oldest);
    for (let i = 1; i < values.length; i++) expect(values[i]!).toBeLessThan(values[i - 1]!);
  });

  it("never drops below the oldest level", () => {
    expect(lineOpacity(10, 4)).toBeCloseTo(REEL_OPACITY.oldest);
    expect(lineOpacity(1, 2)).toBe(REEL_OPACITY.recent);
  });
});

describe("TextReel", () => {
  it("is a polite log that announces additions", () => {
    render(<TextReel aria-label="Release notes" lines={NOTES.slice(0, 2)} />);
    const log = screen.getByRole("log", { name: "Release notes" });
    expect(log).toHaveAttribute("aria-live", "polite");
    expect(log).toHaveAttribute("aria-relevant", "additions");
  });

  it("renders only the last maxVisible lines and reserves their height", () => {
    const { container } = render(<TextReel lines={NOTES} maxVisible={3} />);
    expect(liveLines(container).map((l) => l.textContent)).toEqual(NOTES.slice(-3));
    const log = screen.getByRole("log");
    expect(log.style.height).toBe("calc(3 * 1lh + 2 * var(--su-reel-gap))");
  });

  it("keeps existing lines as the same DOM nodes when one is appended", () => {
    const { rerender } = render(<TextReel lines={NOTES.slice(0, 3)} maxVisible={3} />);
    const second = screen.getByText(NOTES[1]!);
    const third = screen.getByText(NOTES[2]!);
    rerender(<TextReel lines={NOTES.slice(0, 4)} maxVisible={3} />);
    expect(screen.getByText(NOTES[1]!)).toBe(second);
    expect(screen.getByText(NOTES[2]!)).toBe(third);
  });

  it("hides the line that falls off the top while it leaves", () => {
    const { container, rerender } = render(<TextReel lines={NOTES.slice(0, 3)} maxVisible={3} />);
    rerender(<TextReel lines={NOTES.slice(0, 4)} maxVisible={3} />);
    const leaving = Array.from(container.querySelectorAll("[data-reel-line]")).find(
      (l) => l.textContent === NOTES[0],
    );
    if (leaving) expect(leaving).toHaveAttribute("aria-hidden", "true");
    expect(liveLines(container).map((l) => l.textContent)).toEqual(NOTES.slice(1, 4));
  });

  it("starts a new line below its resting place", () => {
    const { rerender } = render(<TextReel lines={NOTES.slice(0, 1)} />);
    rerender(<TextReel lines={NOTES.slice(0, 2)} />);
    const entering = screen.getByText(NOTES[1]!);
    expect(entering.style.transform).toContain("translateY(60%)");
    expect(Number(entering.style.opacity)).toBeLessThan(0.05);
  });

  it("renders initial lines in their final state", () => {
    render(<TextReel lines={NOTES.slice(0, 2)} />);
    expect(screen.getByText(NOTES[1]!).style.opacity).toBe("1");
    expect(screen.getByText(NOTES[0]!).style.opacity).toBe(String(REEL_OPACITY.recent));
  });

  it("enters with opacity only under reduced motion", () => {
    mockMatchMedia((q) => q.includes("prefers-reduced-motion: reduce"));
    const { rerender } = render(<TextReel lines={NOTES.slice(0, 1)} />);
    rerender(<TextReel lines={NOTES.slice(0, 2)} />);
    const entering = screen.getByText(NOTES[1]!);
    expect(entering.style.transform).toBe("");
    expect(Number(entering.style.opacity)).toBeLessThan(0.05);
  });

  it("renders an empty log with its height reserved", () => {
    const { container } = render(<TextReel lines={[]} maxVisible={2} />);
    expect(liveLines(container)).toHaveLength(0);
    expect(screen.getByRole("log").style.height).toBe("calc(2 * 1lh + 1 * var(--su-reel-gap))");
  });

  it("spreads props and merges className on the root", () => {
    render(<TextReel lines={NOTES} className="text-lg" data-testid="reel" />);
    const log = screen.getByRole("log");
    expect(log).toHaveClass("flex", "text-lg");
    expect(log).toHaveAttribute("data-testid", "reel");
  });
});
