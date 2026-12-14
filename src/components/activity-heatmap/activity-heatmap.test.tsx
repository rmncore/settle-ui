import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ActivityHeatmap, levelOf } from "./activity-heatmap";

// 2026-03-01 is a Sunday, so no padding.
const DAYS = Array.from({ length: 14 }, (_, i) => ({ date: `2026-03-${String(i + 1).padStart(2, "0")}`, count: i % 5 }));

describe("ActivityHeatmap", () => {
  it("levels scale to the max", () => {
    expect([0, 1, 2, 3, 4].map((c) => levelOf(c, 4))).toEqual([0, 1, 2, 3, 4]);
    expect(levelOf(1, 10)).toBe(1);
  });

  it("names the total and reads days by keyboard (Right = next week, Down = next day)", async () => {
    render(<ActivityHeatmap title="Commits" days={DAYS} />);
    expect(screen.getByRole("group", { name: /Commits: 26 contributions/ })).toBeInTheDocument();
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByText("Sun, Mar 1: 0 contributions")).toBeInTheDocument();
    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    expect(screen.getByText("Mon, Mar 9: 3 contributions")).toBeInTheDocument();
  });
});
