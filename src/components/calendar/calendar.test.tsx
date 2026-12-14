import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Calendar } from "./calendar";
import { addMonths, monthGrid } from "./dates";

const day = (name: RegExp) => screen.getByRole("button", { name });

describe("dates", () => {
  it("builds a 6-week grid starting on the requested weekday", () => {
    const grid = monthGrid("2026-12", 1);
    expect(grid).toHaveLength(6);
    expect(grid[0]![0]).toBe("2026-11-30"); // a Monday
  });
  it("clamps month arithmetic to the last day", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
  });
});

describe("Calendar", () => {
  it("renders a labelled grid with full-date names and one Tab stop", () => {
    render(<Calendar defaultMonth="2026-12" defaultValue={["2026-12-13"]} />);
    expect(screen.getByRole("grid", { name: "December 2026" })).toBeInTheDocument();
    const selected = day(/December 13, 2026/);
    expect(selected.tabIndex).toBe(0);
    expect(selected.closest('[role="gridcell"]')).toHaveAttribute("aria-selected", "true");
    expect(day(/December 14, 2026/).tabIndex).toBe(-1);
  });

  it("click selects one day in single mode", async () => {
    const onValueChange = vi.fn();
    render(<Calendar defaultMonth="2026-12" onValueChange={onValueChange} />);
    await userEvent.click(day(/December 24, 2026/));
    expect(onValueChange).toHaveBeenCalledWith(["2026-12-24"]);
  });

  it("range mode: start, then end; an earlier day restarts the range", async () => {
    const onValueChange = vi.fn();
    render(<Calendar mode="range" defaultMonth="2026-12" onValueChange={onValueChange} />);
    await userEvent.click(day(/December 10, 2026/));
    await userEvent.click(day(/December 14, 2026/));
    await userEvent.click(day(/December 2, 2026/));
    expect(onValueChange.mock.calls).toEqual([[["2026-12-10"]], [["2026-12-10", "2026-12-14"]], [["2026-12-02"]]]);
  });

  it("arrow keys move by day and week; PageDown changes month", async () => {
    render(<Calendar defaultMonth="2026-12" defaultValue={["2026-12-13"]} />);
    const user = userEvent.setup();
    day(/December 13, 2026/).focus();
    await user.keyboard("{ArrowRight}");
    expect(day(/December 14, 2026/)).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(day(/December 21, 2026/)).toHaveFocus();
    await user.keyboard("{PageDown}");
    expect(screen.getByRole("grid", { name: "January 2027" })).toBeInTheDocument();
    expect(day(/January 21, 2027/)).toHaveFocus();
  });

  it("disables days outside min/max", () => {
    render(<Calendar defaultMonth="2026-12" min="2026-12-10" max="2026-12-20" />);
    expect(day(/December 9, 2026/)).toBeDisabled();
    expect(day(/December 10, 2026/)).not.toBeDisabled();
    expect(day(/December 21, 2026/)).toBeDisabled();
  });

  it("previous/next buttons change the month", async () => {
    render(<Calendar defaultMonth="2026-12" />);
    await userEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("grid", { name: "January 2027" })).toBeInTheDocument();
  });
});
