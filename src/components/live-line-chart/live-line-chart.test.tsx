import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { LiveLineChart } from "./live-line-chart";

describe("LiveLineChart", () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] }));
  afterEach(() => vi.useRealTimers());

  it("adds a point per tick, and the pause control stops it", async () => {
    let n = 40;
    const next = vi.fn(() => n++);
    render(<LiveLineChart title="Latency" unit="ms" next={next} initial={[38, 39]} points={10} />);
    act(() => vi.advanceTimersByTime(2000));
    expect(next).toHaveBeenCalledTimes(2);
    const pause = screen.getByRole("button", { name: /Pause live updates/ });
    await act(() => userEvent.click(pause));
    act(() => vi.advanceTimersByTime(3000));
    expect(next).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Resume live updates" })).toBeInTheDocument();
  });

  it("starts paused under reduced motion", () => {
    act(() => mockMatchMedia((q) => q.includes("reduce")));
    const next = vi.fn(() => 1);
    render(<LiveLineChart title="Latency" next={next} />);
    act(() => vi.advanceTimersByTime(3000));
    expect(next).not.toHaveBeenCalled();
    act(() => mockMatchMedia((q) => q.includes("hover: hover")));
  });
});
