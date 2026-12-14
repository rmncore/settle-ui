import { act, fireEvent, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { FLIP_INTERVAL, FlipText } from "./flip-text";

const WORDS = ["meetings", "manuscripts", "lesson plans"];

const visual = (el: HTMLElement) => el.querySelector<HTMLElement>("[data-flip-visual]")!;
const current = (el: HTMLElement) => visual(el).dataset.flipCurrent;

/** Render, then flush the in-view observer's state update. */
async function mount(ui: ReactElement) {
  const result = render(ui);
  await act(async () => {});
  return result;
}

function advance(ms = FLIP_INTERVAL) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
});

afterEach(() => {
  vi.useRealTimers();
  mockMatchMedia((q) => q.includes("hover: hover"));
});

describe("FlipText", () => {
  it("exposes the whole list once and hides the visual layer", async () => {
    const { container } = await mount(<FlipText words={WORDS} />);
    expect(container.querySelector(".sr-only")).toHaveTextContent("meetings, manuscripts, lesson plans");
    expect(visual(container)).toHaveAttribute("aria-hidden", "true");
  });

  it("uses srLabel when given", async () => {
    const { container } = await mount(<FlipText words={WORDS} srLabel="meetings and manuscripts" />);
    expect(container.querySelector(".sr-only")).toHaveTextContent(/^meetings and manuscripts$/);
  });

  it("reserves the widest word by stacking every word invisibly", async () => {
    const { container } = await mount(<FlipText words={WORDS} />);
    const sizers = Array.from(container.querySelectorAll("[data-flip-sizer]"));
    expect(sizers.map((s) => s.textContent)).toEqual(WORDS);
    for (const s of sizers) expect(s).toHaveClass("invisible", "col-start-1", "row-start-1");
    expect(visual(container)).toHaveClass("inline-grid", "whitespace-nowrap");
  });

  it("advances after each interval and loops", async () => {
    const { container } = await mount(<FlipText words={WORDS} interval={1000} />);
    expect(current(container)).toBe("meetings");
    advance(999);
    expect(current(container)).toBe("meetings");
    advance(1);
    expect(current(container)).toBe("manuscripts");
    advance(1000);
    advance(1000);
    expect(current(container)).toBe("meetings");
  });

  it("splits phrases into words, never letters", async () => {
    const { container } = await mount(<FlipText words={["lesson plans", "notes"]} />);
    const tokens = container.querySelectorAll("[data-flip-word] .inline-block");
    expect(Array.from(tokens).map((t) => t.textContent)).toEqual(["lesson", "plans"]);
  });

  it("stops while paused and resumes after", async () => {
    const { container, rerender } = await mount(<FlipText words={WORDS} paused />);
    advance(FLIP_INTERVAL * 3);
    expect(current(container)).toBe("meetings");
    rerender(<FlipText words={WORDS} />);
    advance();
    expect(current(container)).toBe("manuscripts");
  });

  it("pauses on hover and resumes on leave", async () => {
    const { container } = await mount(<FlipText words={WORDS} />);
    const root = container.firstElementChild as HTMLElement;
    fireEvent.pointerEnter(root);
    advance(FLIP_INTERVAL * 2);
    expect(current(container)).toBe("meetings");
    fireEvent.pointerLeave(root);
    advance();
    expect(current(container)).toBe("manuscripts");
  });

  it("pauses while the link it sits in has focus", async () => {
    const { container, getByRole } = await mount(
      <a href="#plans">
        A notebook for <FlipText words={WORDS} />
      </a>,
    );
    act(() => getByRole("link").focus());
    advance(FLIP_INTERVAL * 2);
    expect(current(container)).toBe("meetings");
    act(() => getByRole("link").blur());
    advance();
    expect(current(container)).toBe("manuscripts");
  });

  it("stops in a hidden tab", async () => {
    const spy = vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    const { container } = await mount(<FlipText words={WORDS} />);
    advance(FLIP_INTERVAL * 2);
    expect(current(container)).toBe("meetings");
    spy.mockReturnValue("visible");
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    advance();
    expect(current(container)).toBe("manuscripts");
    spy.mockRestore();
  });

  it("shows the first word and never advances under reduced motion", async () => {
    mockMatchMedia((q) => q.includes("prefers-reduced-motion: reduce"));
    const { container } = await mount(<FlipText words={WORDS} />);
    advance(FLIP_INTERVAL * 3);
    expect(current(container)).toBe("meetings");
    expect(container.querySelector("[data-flip-word]")).toHaveTextContent("meetings");
    expect(container.querySelector("[data-flip-running]")).toBeNull();
  });

  it("stays static with one word and shows no word with none", async () => {
    const { container, rerender } = await mount(<FlipText words={["notes"]} />);
    expect(container.querySelector("[data-flip-running]")).toBeNull();
    advance(FLIP_INTERVAL * 2);
    expect(current(container)).toBe("notes");
    rerender(<FlipText words={[]} />);
    // The last word may still be leaving (inert); nothing new is present.
    expect(container.querySelector("[data-flip-word]:not([inert])")).toBeNull();
    expect(container.querySelector("[data-flip-sizer]")).toBeNull();
  });

  it("spreads props and merges className on the root", async () => {
    const { container } = await mount(
      <FlipText words={WORDS} className="text-su-fg" data-testid="flip" />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass("relative", "text-su-fg");
    expect(root).toHaveAttribute("data-testid", "flip");
  });
});
