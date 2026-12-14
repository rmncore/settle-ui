import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tooltip } from "./tooltip";

const bubble = (container: HTMLElement) => container.querySelector("[data-tooltip-bubble]");

/**
 * Fake timers, moved well past any earlier test's close so the shared
 * "skip delay" window (which reads performance.now) doesn't apply.
 */
function useIsolatedTimers() {
  vi.useFakeTimers();
  vi.advanceTimersByTime(10 * 60_000);
}

describe("Tooltip", () => {
  afterEach(() => vi.useRealTimers());

  it("describes its trigger even while closed, and adds nothing to the reading order", () => {
    render(
      <Tooltip content="Copy link">
        <button type="button" aria-describedby="other">
          Copy
        </button>
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "Copy" });
    const tip = screen.getByRole("tooltip", { hidden: true });
    expect(button.getAttribute("aria-describedby")).toBe(`other ${tip.id}`);
    expect(button).toHaveAccessibleDescription("Copy link");
    expect(tip).not.toBeVisible();
  });

  it("opens immediately on keyboard focus and closes on blur and Escape", async () => {
    render(
      <>
        <Tooltip content="Copy link" data-testid="tip">
          <button type="button">Copy</button>
        </Tooltip>
        <button type="button">Next</button>
      </>,
    );
    const state = () => screen.getByTestId("tip").getAttribute("data-state");
    const user = userEvent.setup();
    await user.tab();
    expect(state()).toBe("open");
    await user.keyboard("{Escape}");
    expect(state()).toBe("closed");
    await user.tab({ shift: true });
    await user.tab();
    expect(state()).toBe("open");
    await user.tab();
    expect(state()).toBe("closed");
  });

  it("opens on mouse hover only after the delay", () => {
    useIsolatedTimers();
    const { container } = render(
      <Tooltip content="Archive" openDelay={0.4}>
        <button type="button">Archive</button>
      </Tooltip>,
    );
    const wrapper = screen.getByRole("button").parentElement!;
    fireEvent.pointerEnter(wrapper, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(200));
    expect(bubble(container)).toBeNull();
    act(() => vi.advanceTimersByTime(250));
    expect(bubble(container)).not.toBeNull();
  });

  it("ignores touch hover", () => {
    useIsolatedTimers();
    const { container } = render(
      <Tooltip content="Archive">
        <button type="button">Archive</button>
      </Tooltip>,
    );
    fireEvent.pointerEnter(screen.getByRole("button").parentElement!, { pointerType: "touch" });
    act(() => vi.advanceTimersByTime(1000));
    expect(bubble(container)).toBeNull();
  });

  it("a pointer leaving before the delay cancels the open", () => {
    useIsolatedTimers();
    const { container } = render(
      <Tooltip content="Archive">
        <button type="button">Archive</button>
      </Tooltip>,
    );
    const wrapper = screen.getByRole("button").parentElement!;
    fireEvent.pointerEnter(wrapper, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(100));
    fireEvent.pointerLeave(wrapper, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(1000));
    expect(bubble(container)).toBeNull();
  });
});
