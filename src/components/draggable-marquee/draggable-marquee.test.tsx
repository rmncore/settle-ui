import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { gesture } from "@/lib/motion/tokens";
import { mockMatchMedia } from "../../../vitest.setup";
import { DraggableMarquee, releaseVelocity, settleVelocity } from "./draggable-marquee";

const wait = (ms: number) => act(() => new Promise((r) => setTimeout(r, ms)));

const Cards = ({ onOpen }: { onOpen?: () => void }) => (
  <>
    <button type="button" onClick={onOpen}>
      Interaction of Color
    </button>
    <span>Thinking with Type</span>
    <span>Ways of Seeing</span>
  </>
);

const track = (container: HTMLElement) => container.querySelector<HTMLElement>("[data-marquee-track]")!;
const viewport = (container: HTMLElement) => container.querySelector<HTMLElement>("[data-marquee-viewport]")!;
const trackX = (container: HTMLElement) => {
  const match = track(container).style.transform.match(/translateX\((-?[\d.]+)px\)/);
  return match ? parseFloat(match[1]!) : 0;
};
/** Signed distance between two wrapped positions (copy width mocked at 1000px). */
const moved = (from: number, to: number) => ((((to - from) % 1000) + 1500) % 1000) - 500;
const pointer = (clientX: number, clientY = 40) => ({
  pointerId: 1,
  isPrimary: true,
  button: 0,
  pointerType: "mouse",
  clientX,
  clientY,
});

describe("settleVelocity", () => {
  it("decays a fling back to the drift and travels velocity × gesture.momentum extra", () => {
    const dt = 1 / 120;
    let v = 1000;
    let travelled = 0;
    for (let i = 0; i < 240; i++) {
      v = settleVelocity(v, 0, dt);
      travelled += v * dt;
    }
    expect(v).toBe(0);
    expect(travelled).toBeGreaterThan(1000 * gesture.momentum * 0.95);
    expect(travelled).toBeLessThan(1000 * gesture.momentum * 1.05);
    expect(settleVelocity(-48, -48, dt)).toBe(-48);
  });
});

describe("releaseVelocity", () => {
  it("measures recent movement and ignores a release after holding still", () => {
    const samples = [
      { t: 0, x: 0 },
      { t: 50, x: 20 },
      { t: 100, x: 60 },
    ];
    expect(releaseVelocity(samples, 100)).toBeCloseTo(600);
    expect(releaseVelocity(samples, 400)).toBe(0);
    expect(releaseVelocity([], 0)).toBe(0);
  });
});

describe("DraggableMarquee", () => {
  it("exposes only the first copy to assistive tech", () => {
    const { container } = render(
      <DraggableMarquee aria-label="Reading list">
        <Cards />
      </DraggableMarquee>,
    );
    expect(screen.getByRole("region", { name: "Reading list" })).toHaveAccessibleDescription(
      /arrow keys/,
    );
    const copies = Array.from(container.querySelectorAll<HTMLElement>("[data-marquee-copy]"));
    expect(copies.length).toBeGreaterThanOrEqual(2);
    expect(copies[0]).not.toHaveAttribute("aria-hidden");
    for (const copy of copies.slice(1)) {
      expect(copy).toHaveAttribute("aria-hidden", "true");
      expect(copy).toHaveAttribute("inert");
    }
    expect(screen.getAllByRole("button", { name: "Interaction of Color" })).toHaveLength(1);
  });

  it("switches the pause button between Pause and Play", async () => {
    render(
      <DraggableMarquee aria-label="Reading list">
        <Cards />
      </DraggableMarquee>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Pause scrolling content" }));
    expect(screen.getByRole("button", { name: "Play scrolling content" })).toBeInTheDocument();
  });

  it("does not re-render React per frame", async () => {
    const onRender = vi.fn();
    render(
      <Profiler id="m" onRender={onRender}>
        <DraggableMarquee aria-label="Reading list">
          <Cards />
        </DraggableMarquee>
      </Profiler>,
    );
    await wait(50);
    const baseline = onRender.mock.calls.length;
    await wait(250);
    expect(onRender.mock.calls.length).toBe(baseline);
  });

  it("renders one copy in a native scroller under reduced motion", () => {
    mockMatchMedia((q) => q.includes("prefers-reduced-motion: reduce"));
    const { container } = render(
      <DraggableMarquee aria-label="Reading list">
        <Cards />
      </DraggableMarquee>,
    );
    expect(container.querySelector("[data-marquee-track]")).toBeNull();
    expect(container.querySelector("[data-marquee-scroller]")).toHaveAttribute("tabindex", "0");
    expect(screen.getAllByText("Thinking with Type")).toHaveLength(1);
    expect(screen.queryByRole("button", { name: /scrolling content/ })).not.toBeInTheDocument();
    mockMatchMedia((q) => q.includes("hover: hover"));
  });

  describe("with measured layout", () => {
    beforeEach(() => {
      vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(1000);
    });
    afterEach(() => {
      vi.restoreAllMocks();
    });

    const setup = async (onOpen?: () => void) => {
      const utils = render(
        <DraggableMarquee aria-label="Reading list">
          <Cards onOpen={onOpen} />
        </DraggableMarquee>,
      );
      await userEvent.click(screen.getByRole("button", { name: "Pause scrolling content" }));
      await wait(1200);
      return utils;
    };

    it("starts dragging only after 6px and then follows the pointer", async () => {
      const { container } = await setup();
      const start = trackX(container);
      const vp = viewport(container);
      fireEvent.pointerDown(vp, pointer(300));
      fireEvent.pointerMove(vp, pointer(304));
      await wait(50);
      expect(vp).not.toHaveAttribute("data-dragging");
      expect(moved(start, trackX(container))).toBeCloseTo(0);
      fireEvent.pointerMove(vp, pointer(310));
      fireEvent.pointerMove(vp, pointer(250));
      expect(vp).toHaveAttribute("data-dragging");
      await wait(50); // styles are written on the next frame
      expect(moved(start, trackX(container))).toBeCloseTo(-60);
      fireEvent.pointerUp(vp, pointer(250));
      expect(vp).not.toHaveAttribute("data-dragging");
    });

    it("swallows the click that ends a drag but not a plain click", async () => {
      const onOpen = vi.fn();
      const { container } = await setup(onOpen);
      const card = screen.getByRole("button", { name: "Interaction of Color" });
      const vp = viewport(container);

      fireEvent.pointerDown(card, pointer(300));
      fireEvent.pointerMove(card, pointer(320));
      fireEvent.pointerMove(card, pointer(360));
      fireEvent.pointerUp(card, pointer(360));
      fireEvent.click(card);
      expect(onOpen).not.toHaveBeenCalled();

      fireEvent.pointerDown(card, pointer(300));
      fireEvent.pointerUp(card, pointer(300));
      fireEvent.click(card);
      expect(onOpen).toHaveBeenCalledTimes(1);
      expect(vp).not.toHaveAttribute("data-dragging");
    });

    it("lets a vertical move go instead of dragging", async () => {
      const { container } = await setup();
      const start = trackX(container);
      const vp = viewport(container);
      fireEvent.pointerDown(vp, pointer(300, 40));
      fireEvent.pointerMove(vp, pointer(302, 80));
      fireEvent.pointerMove(vp, pointer(360, 90));
      expect(vp).not.toHaveAttribute("data-dragging");
      await wait(50);
      expect(moved(start, trackX(container))).toBeCloseTo(0);
    });

    it("glides about one nudge per arrow key while paused", async () => {
      const { container } = await setup();
      const start = trackX(container);
      const region = screen.getByRole("region", { name: "Reading list" });
      region.focus();
      fireEvent.keyDown(region, { key: "ArrowRight" });
      await wait(1500);
      const distance = moved(start, trackX(container));
      expect(distance).toBeLessThan(-140);
      expect(distance).toBeGreaterThan(-180);
    });
  });
});
