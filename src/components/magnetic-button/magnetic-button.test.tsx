import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { Magnetic } from "./magnetic-button";

describe("Magnetic", () => {
  it("renders its child unchanged and reachable", () => {
    render(
      <Magnetic>
        <button type="button">Get started</button>
      </Magnetic>,
    );
    expect(screen.getByRole("button", { name: "Get started" })).toBeInTheDocument();
  });

  it("ignores touch pointers and reduced motion (no listeners throw, nothing moves)", () => {
    act(() => mockMatchMedia((q) => q.includes("reduce")));
    const { container } = render(
      <Magnetic>
        <button type="button">Go</button>
      </Magnetic>,
    );
    const zone = container.querySelector("[data-magnetic]")!;
    fireEvent.pointerMove(zone, { pointerType: "mouse", clientX: 500, clientY: 500 });
    expect((container.querySelector("[data-magnetic-body]") as HTMLElement).style.transform).toMatch(/^(none)?$/);
    act(() => mockMatchMedia((q) => q.includes("hover: hover")));
  });

  it("widens the attraction zone without changing layout (padding offset by negative margin)", () => {
    const { container } = render(
      <Magnetic range={20}>
        <button type="button">Go</button>
      </Magnetic>,
    );
    const zone = container.querySelector<HTMLElement>("[data-magnetic]")!;
    expect(zone.style.padding).toBe("20px");
    expect(zone.style.margin).toBe("-20px");
  });
});
