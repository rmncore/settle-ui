import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PillNav } from "./pill-nav";

const ITEMS = [
  { value: "overview", label: "Overview", href: "#overview" },
  { value: "specs", label: "Tech Specs", href: "#specs" },
  { value: "buy", label: "Buy", href: "#buy" },
];

describe("PillNav", () => {
  it("marks the current page and moves the indicator on click", () => {
    const onValueChange = vi.fn();
    const { container } = render(<PillNav items={ITEMS} defaultValue="overview" onValueChange={onValueChange} />);
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    fireEvent.click(screen.getByRole("link", { name: "Tech Specs" }));
    expect(onValueChange).toHaveBeenCalledWith("specs", expect.anything());
    expect(screen.getByRole("link", { name: "Tech Specs" })).toHaveAttribute("aria-current", "page");
    expect(container.querySelectorAll("[data-pillnav-current]")).toHaveLength(1);
  });

  it("controlled: follows `value`", () => {
    const { rerender } = render(<PillNav items={ITEMS} value="buy" />);
    expect(screen.getByRole("link", { name: "Buy" })).toHaveAttribute("aria-current", "page");
    rerender(<PillNav items={ITEMS} value="specs" />);
    expect(screen.getByRole("link", { name: "Tech Specs" })).toHaveAttribute("aria-current", "page");
  });
});
