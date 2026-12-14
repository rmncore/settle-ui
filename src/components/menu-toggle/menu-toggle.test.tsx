import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MenuToggle } from "./menu-toggle";

describe("MenuToggle", () => {
  it("toggles aria-expanded and reports changes", async () => {
    const onOpenChange = vi.fn();
    render(<MenuToggle aria-controls="nav" onOpenChange={onOpenChange} />);
    const b = screen.getByRole("button", { name: "Menu" });
    expect(b).toHaveAttribute("aria-expanded", "false");
    expect(b).toHaveAttribute("aria-controls", "nav");
    await userEvent.click(b);
    expect(b).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Enter}");
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("controlled: stays as given", async () => {
    render(<MenuToggle open={false} onOpenChange={() => {}} />);
    await userEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "false");
  });
});
