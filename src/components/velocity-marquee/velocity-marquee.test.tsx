import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler } from "react";
import { describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { VelocityMarquee, velocityMultiplier } from "./velocity-marquee";

const Items = () => (
  <>
    <span>Northwind</span>
    <span>Halden</span>
    <span>Okapi</span>
  </>
);

describe("velocityMultiplier", () => {
  it("is 1 at rest, grows with downward scroll, reverses smoothly with upward scroll, and clamps", () => {
    expect(velocityMultiplier(0)).toBe(1);
    expect(velocityMultiplier(500)).toBeGreaterThan(1);
    expect(velocityMultiplier(-250)).toBeCloseTo(0);
    expect(velocityMultiplier(-1000)).toBeLessThan(0);
    expect(velocityMultiplier(1e6)).toBe(5);
    expect(velocityMultiplier(-1e6)).toBe(-3);
  });
});

describe("VelocityMarquee", () => {
  it("exposes only the first copy to assistive tech", () => {
    const { container } = render(
      <VelocityMarquee aria-label="Press">
        <Items />
      </VelocityMarquee>,
    );
    expect(screen.getByRole("region", { name: "Press" })).toBeInTheDocument();
    const copies = Array.from(container.querySelectorAll<HTMLElement>("[data-marquee-copy]"));
    expect(copies.length).toBeGreaterThanOrEqual(2);
    expect(copies[0]).not.toHaveAttribute("aria-hidden");
    for (const copy of copies.slice(1)) {
      expect(copy).toHaveAttribute("aria-hidden", "true");
      expect(copy).toHaveAttribute("inert");
    }
    expect(screen.getAllByText("Northwind")).toHaveLength(copies.length);
  });

  it("switches the pause button between Pause and Play", async () => {
    render(
      <VelocityMarquee aria-label="Press">
        <Items />
      </VelocityMarquee>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Pause scrolling content" }));
    expect(screen.getByRole("button", { name: "Play scrolling content" })).toBeInTheDocument();
  });

  it("does not re-render React per frame", async () => {
    const onRender = vi.fn();
    render(
      <Profiler id="m" onRender={onRender}>
        <VelocityMarquee aria-label="Press">
          <Items />
        </VelocityMarquee>
      </Profiler>,
    );
    await act(() => new Promise((r) => setTimeout(r, 50)));
    const baseline = onRender.mock.calls.length;
    await act(() => new Promise((r) => setTimeout(r, 250)));
    expect(onRender.mock.calls.length).toBe(baseline);
  });

  it("renders one static copy and no pause button under reduced motion", () => {
    mockMatchMedia((q) => q.includes("prefers-reduced-motion: reduce"));
    const { container } = render(
      <VelocityMarquee aria-label="Press">
        <Items />
      </VelocityMarquee>,
    );
    expect(container.querySelectorAll("[data-marquee-copy]")).toHaveLength(0);
    expect(screen.getAllByText("Northwind")).toHaveLength(1);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    mockMatchMedia((q) => q.includes("hover: hover"));
  });
});
