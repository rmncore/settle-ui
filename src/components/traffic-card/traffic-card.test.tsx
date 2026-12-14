import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TrafficCard, shares, type TrafficRange } from "./traffic-card";

const sources = [
  { id: "search", label: "Search" },
  { id: "direct", label: "Direct" },
];
const ranges: TrafficRange[] = [
  { value: "7d", label: "7D", caption: "Last 7 days", visits: { search: 300, direct: 100 } },
  { value: "30d", label: "30D", caption: "Last 30 days", visits: { search: 500, direct: 500 } },
  { value: "none", label: "None", visits: {} },
];

describe("shares", () => {
  it("returns offsets and shares that add up", () => {
    const { total, parts } = shares(sources, { search: 300, direct: 100 });
    expect(total).toBe(400);
    expect(parts.map((p) => p.share)).toEqual([0.75, 0.25]);
    expect(parts.map((p) => p.offset)).toEqual([0, 0.75]);
  });
  it("handles zero and negative visits", () => {
    expect(shares(sources, { search: -5 }).parts.every((p) => p.share === 0)).toBe(true);
  });
});

describe("TrafficCard", () => {
  it("renders total, rows and a range radio group", () => {
    render(<TrafficCard title="Traffic" sources={sources} ranges={ranges} />);
    expect(screen.getByRole("region", { name: "Traffic" })).toBeInTheDocument();
    expect(screen.getByRole("radiogroup", { name: "Range" })).toBeInTheDocument();
    expect(screen.getByText("Last 7 days")).toBeInTheDocument();
    expect(screen.getAllByText("400").length).toBeGreaterThan(0);
    expect(screen.getAllByText("75%").length).toBeGreaterThan(0);
  });

  it("changing range updates numbers, announces and reports", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TrafficCard title="Traffic" sources={sources} ranges={ranges} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("radio", { name: "30D" }));
    expect(onValueChange).toHaveBeenCalledWith("30d");
    expect(screen.getAllByText("1,000").length).toBeGreaterThan(0);
    expect(screen.getAllByText("50%").length).toBeGreaterThan(0);
    expect(screen.getByRole("status")).toHaveTextContent("Showing 30D");
  });

  it("segments are positioned with transforms only", () => {
    render(<TrafficCard title="Traffic" sources={sources} ranges={ranges} />);
    const seg = document.querySelector<HTMLElement>('[data-traffic-segment="direct"]')!;
    expect(seg.style.transform).toMatch(/translateX\(75%\).*scaleX\(0\.25\)/);
    expect(seg.getAttribute("style") ?? "").not.toMatch(/(^|;)\s*(width|left)\s*:/);
  });

  it("shows an empty state when a range has no visits", () => {
    render(<TrafficCard title="Traffic" sources={sources} ranges={ranges} defaultValue="none" />);
    expect(screen.getByText("No visits in this range.")).toBeInTheDocument();
  });
});
