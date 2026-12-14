import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { DragToConfirm } from "./drag-to-confirm";

const slider = () => screen.getByRole("slider", { name: "Slide to pay $1,099" });

// jsdom has no layout: give the track a real width so travel is measurable.
const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetWidth");
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", { configurable: true, get: () => 320 });
});
afterAll(() => {
  if (original) Object.defineProperty(HTMLElement.prototype, "offsetWidth", original);
});

describe("DragToConfirm", () => {
  it("is a named slider at 0%", () => {
    render(<DragToConfirm label="Slide to pay $1,099" onConfirm={() => {}} />);
    expect(slider()).toHaveAttribute("aria-valuenow", "0");
  });

  it("arrow keys move it in steps; End confirms once", async () => {
    const onConfirm = vi.fn();
    render(<DragToConfirm label="Slide to pay $1,099" onConfirm={onConfirm} resetAfter={null} />);
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(slider()).toHaveAttribute("aria-valuenow", "20");
    expect(onConfirm).not.toHaveBeenCalled();
    await user.keyboard("{End}{End}");
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(slider()).toHaveAttribute("aria-valuenow", "100");
    expect(slider()).toHaveAttribute("aria-valuetext", "Confirmed");
  });

  it("Escape returns to the start", async () => {
    render(<DragToConfirm label="Slide to pay $1,099" onConfirm={() => {}} />);
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowRight}{Escape}");
    expect(slider()).toHaveAttribute("aria-valuenow", "0");
  });

  it("a short drag springs back without confirming", () => {
    const onConfirm = vi.fn();
    render(<DragToConfirm label="Slide to pay $1,099" onConfirm={onConfirm} />);
    const h = slider();
    fireEvent.pointerDown(h, { clientX: 0, button: 0, isPrimary: true, pointerId: 1 });
    fireEvent.pointerMove(h, { clientX: 20, isPrimary: true, pointerId: 1 });
    fireEvent.pointerUp(h, { clientX: 20, isPrimary: true, pointerId: 1 });
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("does nothing when disabled", async () => {
    const onConfirm = vi.fn();
    render(<DragToConfirm label="Slide to pay $1,099" onConfirm={onConfirm} disabled />);
    expect(slider()).toHaveAttribute("tabindex", "-1");
    slider().focus();
    await userEvent.keyboard("{End}");
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
