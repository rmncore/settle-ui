import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PeekCard } from "./peek-card";

const Example = () => (
  <PeekCard content="Ada Lovelace · Mathematician, 1815–1852">
    <a href="#ada">Ada</a>
  </PeekCard>
);

describe("PeekCard", () => {
  it("the link is described by the preview text", () => {
    render(<Example />);
    expect(screen.getByRole("link", { name: "Ada" })).toHaveAccessibleDescription(/Mathematician/);
  });

  it("opens on keyboard focus, closes with Escape", async () => {
    const { container } = render(<Example />);
    await userEvent.tab();
    await act(() => new Promise((r) => setTimeout(r, 0)));
    expect(container.querySelector("[data-peek-card]")).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await act(() => new Promise((r) => setTimeout(r, 0)));
    expect(container.firstElementChild).toHaveAttribute("data-state", "closed");
  });

  describe("hover", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());
    it("opens only after the hover delay, and not for touch", () => {
      const { container } = render(<Example />);
      const root = container.firstElementChild!;
      fireEvent.pointerEnter(root, { pointerType: "touch" });
      act(() => vi.advanceTimersByTime(1000));
      expect(root).toHaveAttribute("data-state", "closed");
      fireEvent.pointerEnter(root, { pointerType: "mouse" });
      act(() => vi.advanceTimersByTime(100));
      expect(root).toHaveAttribute("data-state", "closed");
      act(() => vi.advanceTimersByTime(400));
      expect(root).toHaveAttribute("data-state", "open");
    });
  });
});
