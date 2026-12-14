import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RippleButton } from "./ripple-button";

describe("RippleButton", () => {
  it("is a button that clicks", async () => {
    const onClick = vi.fn();
    render(<RippleButton onClick={onClick}>Add to bag</RippleButton>);
    await userEvent.click(screen.getByRole("button", { name: "Add to bag" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("spawns a decorative ripple at the press point, and from the centre for keys", () => {
    const { container } = render(<RippleButton>Add</RippleButton>);
    const b = screen.getByRole("button");
    fireEvent.pointerDown(b, { button: 0, clientX: 10, clientY: 10 });
    expect(container.querySelectorAll("[data-ripple]")).toHaveLength(1);
    expect(container.querySelector("[data-ripple]")!.closest("[aria-hidden]")).not.toBeNull();
    fireEvent.keyDown(b, { key: "Enter" });
    expect(container.querySelectorAll("[data-ripple]")).toHaveLength(2);
  });

  it("caps simultaneous ripples", () => {
    const { container } = render(<RippleButton>Add</RippleButton>);
    const b = screen.getByRole("button");
    for (let i = 0; i < 6; i++) fireEvent.pointerDown(b, { button: 0 });
    expect(container.querySelectorAll("[data-ripple]").length).toBeLessThanOrEqual(3);
  });
});
