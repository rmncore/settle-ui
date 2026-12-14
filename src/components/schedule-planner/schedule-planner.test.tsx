import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SchedulePlanner, type ScheduleEvent } from "./schedule-planner";

const DAYS = ["Mon 14", "Tue 15", "Wed 16"];
const EVENTS: ScheduleEvent[] = [
  { id: "a", title: "Design review", day: 1, start: 10 * 60 + 30, end: 11 * 60 + 30, tone: "accent" },
  { id: "b", title: "Standup", day: 0, start: 9 * 60, end: 9 * 60 + 15 },
  { id: "c", title: "Late sync", day: 2, start: 17 * 60, end: 18 * 60 },
];

describe("SchedulePlanner", () => {
  it("names events with their day and times", () => {
    render(<SchedulePlanner days={DAYS} defaultValue={EVENTS} />);
    expect(screen.getByRole("button", { name: "Design review, Tue 15, 10:30 to 11:30" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Standup, Mon 14, 9:00 to 9:15" })).toBeInTheDocument();
  });

  it("moves by a step and a day with arrows and announces it", async () => {
    const onValueChange = vi.fn();
    render(<SchedulePlanner days={DAYS} defaultValue={EVENTS} onValueChange={onValueChange} />);
    screen.getByRole("button", { name: /Design review/ }).focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("status")).toHaveTextContent("Moved Design review, Tue 15, 10:45 to 11:45");
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Design review, Wed 16, 10:45 to 11:45" })).toHaveFocus();
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it("changes length with Shift and keeps at least one step", async () => {
    render(<SchedulePlanner days={DAYS} defaultValue={EVENTS} />);
    screen.getByRole("button", { name: /Standup/ }).focus();
    await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
    expect(screen.getByRole("button", { name: "Standup, Mon 14, 9:00 to 9:30" })).toBeInTheDocument();
    await userEvent.keyboard("{Shift>}{ArrowUp}{ArrowUp}{ArrowUp}{/Shift}");
    expect(screen.getByRole("button", { name: "Standup, Mon 14, 9:00 to 9:15" })).toBeInTheDocument();
  });

  it("clamps moves at the edges of the grid", async () => {
    const onValueChange = vi.fn();
    render(<SchedulePlanner days={DAYS} defaultValue={EVENTS} onValueChange={onValueChange} />);
    screen.getByRole("button", { name: /Late sync/ }).focus();
    await userEvent.keyboard("{ArrowDown}{ArrowRight}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Late sync, Wed 16, 17:00 to 18:00" })).toBeInTheDocument();
  });
});
