import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { InteractiveTimeline, type TimelineEvent } from "./interactive-timeline";

const EVENTS: TimelineEvent[] = [
  { id: "2019", date: "2019", title: "Two founders, one spare room" },
  { id: "2021", date: "2021", title: "First thousand customers" },
  { id: "2023", date: "2023", title: "Offices in Lisbon and Pune" },
  { id: "2026", date: "2026", title: "Carbon-neutral shipping" },
];

describe("InteractiveTimeline", () => {
  it("selects the last event by default", () => {
    render(<InteractiveTimeline events={EVENTS} />);
    expect(screen.getByRole("tab", { name: "2026" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Carbon-neutral shipping");
  });

  it("steps with arrow keys and jumps with Home/End", async () => {
    render(<InteractiveTimeline events={EVENTS} />);
    screen.getByRole("tab", { name: "2026" }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "2023" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "2023" })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "2019" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "2026" })).toHaveAttribute("aria-selected", "true");
  });

  it("selects on click", async () => {
    const onValueChange = vi.fn();
    render(<InteractiveTimeline events={EVENTS} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("tab", { name: "2021" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2021");
    expect(screen.getByRole("tab", { name: "2021" })).toHaveAttribute("aria-selected", "true");
  });
});
