import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Breadcrumb } from "./breadcrumb";

const TRAIL = [
  { label: "Home", href: "/" },
  { label: "Store", href: "/store" },
  { label: "Mac", href: "/store/mac" },
  { label: "MacBook Air", href: "/store/mac/air" },
  { label: "Configure", href: "/store/mac/air/configure" },
];

describe("Breadcrumb", () => {
  it("is a breadcrumb landmark; the last crumb is the current page, not a link", () => {
    render(<Breadcrumb items={TRAIL.slice(0, 3)} />);
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(screen.getByText("Mac")).toHaveAttribute("aria-current", "page");
  });

  it("folds the middle of long trails and expands it in place", async () => {
    render(<Breadcrumb items={TRAIL} maxVisible={4} />);
    expect(screen.queryByRole("link", { name: "Store" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Show full path" }));
    expect(screen.getByRole("link", { name: "Store" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });
});
