import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { UptimeBars, type UptimeDay } from "./uptime-bars";

const days: UptimeDay[] = [
  { date: "2026-10-13", status: "operational", uptime: 1 },
  { date: "2026-10-14", status: "outage", uptime: 0.9 },
  { date: "2026-10-15", status: "degraded", uptime: 0.992 },
];

const label = (container: HTMLElement) => container.querySelector("[data-uptime-label]");

describe("UptimeBars", () => {
  it("renders a labelled listbox with a fully labelled option per day", () => {
    render(<UptimeBars name="Registry" days={days} />);
    const box = screen.getByRole("listbox", { name: "Registry, daily uptime" });
    expect(box).toBeInTheDocument();
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(3);
    expect(options[2]).toHaveAccessibleName("Oct 15, 2026: Degraded, 99.2% uptime");
  });

  it("shows the last day's status and the mean uptime", () => {
    render(<UptimeBars name="Registry" days={days} />);
    expect(screen.getByText("Degraded")).toBeInTheDocument();
    expect(screen.getByText("96.4% uptime")).toBeInTheDocument();
  });

  it("moves the active day with arrows, Home and End", async () => {
    const { container } = render(<UptimeBars name="Registry" days={days} />);
    const box = screen.getByRole("listbox");
    const user = userEvent.setup();
    await user.tab();
    expect(box).toHaveFocus();
    expect(label(container)).toHaveTextContent("Oct 15");

    await user.keyboard("{ArrowLeft}");
    const options = screen.getAllByRole("option");
    expect(box).toHaveAttribute("aria-activedescendant", options[1]!.id);
    expect(options[1]).toHaveAttribute("aria-selected", "true");
    expect(label(container)).toHaveTextContent("Oct 14 · Outage · 90%");

    await user.keyboard("{Home}");
    expect(box).toHaveAttribute("aria-activedescendant", options[0]!.id);
    await user.keyboard("{End}");
    expect(box).toHaveAttribute("aria-activedescendant", options[2]!.id);
  });

  it("shows an empty state", () => {
    render(<UptimeBars name="Registry" days={[]} />);
    expect(screen.getByText("No data yet")).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
