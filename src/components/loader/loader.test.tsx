import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { Loader } from "./loader";

describe("Loader", () => {
  it.each(["spinner", "dots", "bar"] as const)("%s announces its label", (variant) => {
    render(<Loader variant={variant} label="Loading results" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading results");
  });

  it("holds still under reduced motion", () => {
    act(() => mockMatchMedia((q) => q.includes("reduce")));
    const { container } = render(<Loader variant="dots" />);
    expect(container.innerHTML).not.toMatch(/animate-\[/);
    act(() => mockMatchMedia((q) => q.includes("hover: hover")));
  });
});
