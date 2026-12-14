import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { opacity } from "@/lib/motion/tokens";
import { FocusGroup, FocusItem } from "./focus-mode";

describe("FocusGroup", () => {
  it("sets the dim level from the token and marks items", () => {
    const { container } = render(
      <FocusGroup>
        <FocusItem>Camera</FocusItem>
        <FocusItem>Battery</FocusItem>
      </FocusGroup>,
    );
    const group = container.firstElementChild as HTMLElement;
    expect(group.style.getPropertyValue("--su-focus-dim")).toBe(String(opacity.subdued));
    expect(group.querySelectorAll("[data-focus-item]")).toHaveLength(2);
  });

  it("accepts a custom dim", () => {
    const { container } = render(<FocusGroup dim={0.5} />);
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--su-focus-dim")).toBe("0.5");
  });
});
