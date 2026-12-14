import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler } from "react";
import { describe, expect, it, vi } from "vitest";
import { scale } from "@/lib/motion/tokens";
import { mockMatchMedia } from "../../../vitest.setup";
import { DiscoverButton } from "./discover-button";

const wait = (ms: number) => act(() => new Promise((r) => setTimeout(r, ms)));
const pill = (root: HTMLElement) => root.querySelector<HTMLElement>("[data-discover-pill]")!;
const translate = (el: HTMLElement, axis: "X" | "Y") => {
  const match = el.style.transform.match(new RegExp(`translate${axis}\\((-?[\\d.]+)px\\)`));
  return match ? parseFloat(match[1]!) : 0;
};
const resetMedia = () => mockMatchMedia((q) => q.includes("hover: hover"));

describe("DiscoverButton", () => {
  it("renders a link with href and a button without, named by the label once", () => {
    render(
      <>
        <DiscoverButton href="/lamp">Explore the lamp</DiscoverButton>
        <DiscoverButton variant="quiet">Add to bag</DiscoverButton>
      </>,
    );
    expect(screen.getByRole("link", { name: "Explore the lamp" })).toHaveAttribute("href", "/lamp");
    const button = screen.getByRole("button", { name: "Add to bag" });
    expect(button).toHaveAttribute("type", "button");
    expect(button.querySelector("[data-roll-copy]")).toHaveAttribute("aria-hidden", "true");
  });

  it("rolls on mouse hover and returns on leave", () => {
    render(<DiscoverButton href="/lamp">Explore the lamp</DiscoverButton>);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("data-state", "rest");
    fireEvent.pointerEnter(link, { pointerType: "mouse" });
    expect(link).toHaveAttribute("data-state", "rolled");
    fireEvent.pointerLeave(link, { pointerType: "mouse" });
    expect(link).toHaveAttribute("data-state", "rest");
  });

  it("does not roll on touch", () => {
    render(<DiscoverButton href="/lamp">Explore the lamp</DiscoverButton>);
    const link = screen.getByRole("link");
    fireEvent.pointerEnter(link, { pointerType: "touch" });
    expect(link).toHaveAttribute("data-state", "rest");
  });

  it("rolls on keyboard focus", async () => {
    render(<DiscoverButton>Add to bag</DiscoverButton>);
    await userEvent.tab();
    const button = screen.getByRole("button");
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("data-state", "rolled");
  });

  it("leans toward the pointer, clamped to a few px", async () => {
    render(<DiscoverButton>Add to bag</DiscoverButton>);
    const button = screen.getByRole("button");
    fireEvent.pointerEnter(button, { pointerType: "mouse" });
    fireEvent.pointerMove(button, { pointerType: "mouse", clientX: 200, clientY: -200 });
    await wait(700);
    expect(translate(pill(button), "X")).toBeCloseTo(4, 0);
    expect(translate(pill(button), "Y")).toBeCloseTo(-4, 0);
  });

  it("has no magnet without a fine hover pointer", async () => {
    mockMatchMedia(() => false);
    render(<DiscoverButton>Add to bag</DiscoverButton>);
    const button = screen.getByRole("button");
    fireEvent.pointerEnter(button, { pointerType: "mouse" });
    fireEvent.pointerMove(button, { pointerType: "mouse", clientX: 200, clientY: -200 });
    await wait(300);
    expect(translate(pill(button), "X")).toBe(0);
    expect(button).toHaveAttribute("data-state", "rest");
    resetMedia();
  });

  it("scales the pill on press", async () => {
    render(<DiscoverButton>Add to bag</DiscoverButton>);
    const button = screen.getByRole("button");
    fireEvent.pointerDown(button, { button: 0, isPrimary: true, pointerType: "mouse" });
    await wait(200);
    expect(pill(button).style.transform).toContain(`scale(${scale.press})`);
    fireEvent.pointerUp(button, { button: 0, isPrimary: true, pointerType: "mouse" });
    await wait(300);
    expect(pill(button).style.transform).not.toContain("scale(0.9");
  });

  it("does not re-render React per frame while the magnet follows", async () => {
    const onRender = vi.fn();
    render(
      <Profiler id="cta" onRender={onRender}>
        <DiscoverButton>Add to bag</DiscoverButton>
      </Profiler>,
    );
    const button = screen.getByRole("button");
    fireEvent.pointerEnter(button, { pointerType: "mouse" });
    await wait(20);
    const baseline = onRender.mock.calls.length;
    for (let i = 0; i < 10; i++) {
      fireEvent.pointerMove(button, { pointerType: "mouse", clientX: i * 3, clientY: i });
    }
    await wait(300);
    expect(onRender.mock.calls.length).toBe(baseline);
  });

  it("renders no rolling copy and does not roll under reduced motion", () => {
    mockMatchMedia((q) => q.includes("prefers-reduced-motion: reduce") || q.includes("hover: hover"));
    render(<DiscoverButton href="/lamp">Explore the lamp</DiscoverButton>);
    const link = screen.getByRole("link", { name: "Explore the lamp" });
    expect(link.querySelector("[data-roll-copy]")).toBeNull();
    fireEvent.pointerEnter(link, { pointerType: "mouse" });
    expect(link).toHaveAttribute("data-state", "rest");
    expect(pill(link).style.transform).toBe("");
    resetMedia();
  });
});
