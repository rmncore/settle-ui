import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ExpandingIconButton } from "./expanding-icon-button";

const Phone = () => <svg data-testid="icon" />;

describe("ExpandingIconButton", () => {
  it("is always named by its label", () => {
    render(<ExpandingIconButton icon={<Phone />} label="Book a call" />);
    expect(screen.getByRole("button", { name: "Book a call" })).toHaveAttribute("data-state", "closed");
  });

  it("opens on mouse hover, not on touch", () => {
    render(<ExpandingIconButton icon={<Phone />} label="Book a call" />);
    const b = screen.getByRole("button");
    fireEvent.pointerEnter(b, { pointerType: "touch" });
    expect(b).toHaveAttribute("data-state", "closed");
    fireEvent.pointerEnter(b, { pointerType: "mouse" });
    expect(b).toHaveAttribute("data-state", "open");
    fireEvent.pointerLeave(b, { pointerType: "mouse" });
    expect(b).toHaveAttribute("data-state", "closed");
  });

  it("opens on keyboard focus and can be held open", async () => {
    const { rerender } = render(<ExpandingIconButton icon={<Phone />} label="Book a call" />);
    await userEvent.tab();
    expect(screen.getByRole("button")).toHaveAttribute("data-state", "open");
    rerender(<ExpandingIconButton icon={<Phone />} label="Book a call" expanded />);
    screen.getByRole("button").blur();
    expect(screen.getByRole("button")).toHaveAttribute("data-state", "open");
  });
});
