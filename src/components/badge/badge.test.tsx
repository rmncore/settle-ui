import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders its text with a tone", () => {
    render(<Badge tone="accent">Beta</Badge>);
    expect(screen.getByText("Beta")).toBeInTheDocument();
  });

  it("a live dot pings unless motion is reduced", () => {
    const { container, unmount } = render(<Badge dot="live">Recording</Badge>);
    expect(container.querySelector("[data-badge-ping]")).not.toBeNull();
    unmount();
    act(() => mockMatchMedia((q) => q.includes("reduce")));
    const again = render(<Badge dot="live">Recording</Badge>);
    expect(again.container.querySelector("[data-badge-ping]")).toBeNull();
    act(() => mockMatchMedia((q) => q.includes("hover: hover")));
  });

  it("removable chips have a named remove button", async () => {
    const onRemove = vi.fn();
    render(<Badge onRemove={onRemove}>Design</Badge>);
    await userEvent.click(screen.getByRole("button", { name: "Remove Design" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
