import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MetricsOverview, resample, sparkPaths, type Metric } from "./metrics-overview";

const ranges = [
  { value: "today", label: "Today", caption: "Apr 17" },
  { value: "week", label: "Week", caption: "Apr 13 – Apr 17" },
];

const metrics: Metric[] = [
  {
    id: "commits",
    label: "Commits",
    data: {
      today: { value: 14, delta: 0.05, series: [1, 3, 2, 5] },
      week: { value: 91, delta: 0.12, series: [10, 14, 12, 20, 18, 17] },
    },
  },
  {
    id: "review",
    label: "Avg. review time",
    format: { style: "unit", unit: "hour", unitDisplay: "narrow", maximumFractionDigits: 1 },
    invertDelta: true,
    data: { week: { value: 3.4, delta: -0.18, series: [5, 4.2, 4, 3.6, 3.4] } },
  },
];

const tile = (name: string) => screen.getByRole("group", { name });

describe("resample / sparkPaths", () => {
  it("resamples to a fixed length and keeps endpoints", () => {
    const r = resample([0, 10], 5);
    expect(r).toEqual([0, 2.5, 5, 7.5, 10]);
  });

  it("produces paths with the same command count for any series", () => {
    const count = (d: string) => (d.match(/[MLZ]/g) ?? []).length;
    const a = sparkPaths([1, 2, 3]);
    const b = sparkPaths([5, 1, 9, 2, 8, 3, 7, 4, 6]);
    const flat = sparkPaths([4, 4, 4]);
    expect(count(a.line)).toBe(count(b.line));
    expect(count(a.area)).toBe(count(b.area));
    expect(flat.line).not.toMatch(/NaN/);
  });
});

describe("MetricsOverview", () => {
  it("renders a labelled section, a range radio group, and a tile per metric", () => {
    render(<MetricsOverview title="Overview" ranges={ranges} metrics={metrics} defaultValue="week" />);
    expect(screen.getByRole("region", { name: "Overview" })).toBeInTheDocument();
    expect(screen.getByRole("radiogroup", { name: "Range" })).toBeInTheDocument();
    expect(tile("Commits")).toBeInTheDocument();
    expect(tile("Avg. review time")).toBeInTheDocument();
    expect(screen.getByText("Apr 13 – Apr 17")).toBeInTheDocument();
  });

  it("updates values when the range changes and reports it", async () => {
    const onValueChange = vi.fn();
    render(
      <MetricsOverview title="Overview" ranges={ranges} metrics={metrics} defaultValue="week" onValueChange={onValueChange} />,
    );
    expect(within(tile("Commits")).getByText("91", { selector: ".sr-only" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "Today" }));
    expect(onValueChange).toHaveBeenCalledWith("today");
    expect(within(tile("Commits")).getByText("14", { selector: ".sr-only" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Showing Today");
  });

  it("reads deltas as words and respects invertDelta", () => {
    render(<MetricsOverview title="Overview" ranges={ranges} metrics={metrics} defaultValue="week" />);
    expect(within(tile("Commits")).getByText("up 12% from the previous period")).toBeInTheDocument();
    const review = within(tile("Avg. review time"));
    expect(review.getByText("down 18% from the previous period")).toBeInTheDocument();
    expect(tile("Avg. review time").querySelector("[data-trend]")).toHaveAttribute("data-trend", "good");
  });

  it("shows a dash when a range has no data", () => {
    render(<MetricsOverview title="Overview" ranges={ranges} metrics={metrics} defaultValue="today" />);
    expect(within(tile("Avg. review time")).getByText("—")).toBeInTheDocument();
  });
});
