import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RotaryDial } from "./rotary-dial";

const dial = () => screen.getByRole("slider", { name: "Temperature" });

describe("RotaryDial", () => {
  it("is a slider with value, range and formatted text", () => {
    render(<RotaryDial aria-label="Temperature" min={16} max={28} defaultValue={21} format={(v) => `${v}°`} />);
    expect(dial()).toHaveAttribute("aria-valuenow", "21");
    expect(dial()).toHaveAttribute("aria-valuemin", "16");
    expect(dial()).toHaveAttribute("aria-valuetext", "21°");
  });

  it("keys step, page and jump within bounds", async () => {
    const onValueChange = vi.fn();
    render(<RotaryDial aria-label="Temperature" min={0} max={100} defaultValue={50} onValueChange={onValueChange} />);
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(dial()).toHaveAttribute("aria-valuenow", "52");
    await user.keyboard("{PageDown}");
    expect(dial()).toHaveAttribute("aria-valuenow", "42");
    await user.keyboard("{End}{ArrowUp}");
    expect(dial()).toHaveAttribute("aria-valuenow", "100");
    await user.keyboard("{Home}");
    expect(onValueChange).toHaveBeenLastCalledWith(0);
  });

  it("turning clockwise around the centre raises the value", () => {
    render(<RotaryDial aria-label="Temperature" defaultValue={50} />);
    const el = dial();
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 200, right: 200, bottom: 200, x: 0, y: 0, toJSON() {} });
    // From 12 o'clock to 3 o'clock: +90° of a 270° sweep ≈ +33.
    fireEvent.pointerDown(el, { clientX: 100, clientY: 0, button: 0, isPrimary: true, pointerId: 1 });
    fireEvent.pointerMove(el, { clientX: 171, clientY: 29, pointerId: 1 });
    fireEvent.pointerMove(el, { clientX: 200, clientY: 100, pointerId: 1 });
    fireEvent.pointerUp(el, { clientX: 200, clientY: 100, pointerId: 1 });
    expect(Number(el.getAttribute("aria-valuenow"))).toBe(83);
  });

  it("is inert when disabled", async () => {
    render(<RotaryDial aria-label="Temperature" disabled defaultValue={10} />);
    expect(dial()).toHaveAttribute("tabindex", "-1");
    dial().focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(dial()).toHaveAttribute("aria-valuenow", "10");
  });
});
