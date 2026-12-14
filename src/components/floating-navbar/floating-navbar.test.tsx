import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FloatingNavbar } from "./floating-navbar";

const LINKS = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
];

describe("FloatingNavbar", () => {
  it("renders a main landmark with its links, shown at the top", () => {
    const { container } = render(<FloatingNavbar brand="Northwind" links={LINKS} />);
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Features" }).length).toBeGreaterThan(0);
    expect(container.querySelector("header")).toHaveAttribute("data-state", "shown");
  });

  it("the menu toggle reveals the compact link list", async () => {
    render(<FloatingNavbar brand="Northwind" links={LINKS} />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById(toggle.getAttribute("aria-controls")!)).not.toBeNull();
  });
});
