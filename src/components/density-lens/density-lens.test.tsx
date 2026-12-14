import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DensityLens } from "./density-lens";

describe("DensityLens", () => {
  it("leaves the content readable once; the magnified copy is hidden and inert", () => {
    const { container } = render(
      <DensityLens>
        <p>Q3 revenue 4.2M</p>
      </DensityLens>,
    );
    expect(screen.getAllByText("Q3 revenue 4.2M").filter((el) => !el.closest("[data-lens]"))).toHaveLength(1);
    const lens = container.querySelector("[data-lens]")!;
    expect(lens).toHaveAttribute("aria-hidden", "true");
    expect(lens.querySelector("[inert]")).not.toBeNull();
  });

  it("turns on for a mouse, not for touch", () => {
    const { container } = render(<DensityLens>Chart</DensityLens>);
    const root = container.firstElementChild!;
    fireEvent.pointerEnter(root, { pointerType: "touch" });
    expect(root).toHaveAttribute("data-density-lens", "off");
    fireEvent.pointerEnter(root, { pointerType: "mouse", clientX: 10, clientY: 10 });
    expect(root).toHaveAttribute("data-density-lens", "on");
  });
});
