import { act, fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { CursorArea } from "./cursor-follower";

describe("CursorArea", () => {
  it("a decorative ring follows a mouse and shows a target's label", () => {
    const { container, getByText } = render(
      <CursorArea>
        <a href="#film" data-cursor="Play">
          Film
        </a>
      </CursorArea>,
    );
    const root = container.firstElementChild!;
    expect(container.querySelector("[data-cursor-ring]")).toHaveAttribute("aria-hidden", "true");
    fireEvent.pointerEnter(root, { pointerType: "mouse" });
    expect(root).toHaveAttribute("data-cursor-area", "active");
    fireEvent.pointerMove(getByText("Film"), { pointerType: "mouse", clientX: 5, clientY: 5 });
    expect(container.querySelector("[data-cursor-ring]")).toHaveTextContent("Play");
  });

  it("is off under reduced motion", () => {
    act(() => mockMatchMedia((q) => q.includes("reduce")));
    const { container } = render(<CursorArea>Hi</CursorArea>);
    expect(container.querySelector("[data-cursor-ring]")).toBeNull();
    act(() => mockMatchMedia((q) => q.includes("hover: hover")));
  });
});
