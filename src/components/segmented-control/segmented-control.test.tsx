import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { SegmentedControl } from "./segmented-control";

function Periods(props: Partial<Parameters<typeof SegmentedControl.Root>[0]> & { disableMiddle?: boolean }) {
  const { disableMiddle, ...rest } = props;
  return (
    <SegmentedControl.Root aria-label="Range" {...rest}>
      <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
      <SegmentedControl.Item value="week" disabled={disableMiddle}>
        Week
      </SegmentedControl.Item>
      <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
    </SegmentedControl.Root>
  );
}

const radio = (name: string) => screen.getByRole("radio", { name });
const surfaces = (container: HTMLElement) =>
  container.querySelectorAll("[data-segmented-surface]");

describe("SegmentedControl", () => {
  it("renders a radiogroup with one checked radio as the only tab stop", () => {
    render(<Periods defaultValue="week" />);
    expect(screen.getByRole("radiogroup", { name: "Range" })).toBeInTheDocument();
    expect(radio("Week")).toHaveAttribute("aria-checked", "true");
    expect(radio("Day")).toHaveAttribute("aria-checked", "false");
    expect(radio("Week").tabIndex).toBe(0);
    expect(radio("Day").tabIndex).toBe(-1);
    expect(radio("Month").tabIndex).toBe(-1);
  });

  it("makes the first enabled item the tab stop when nothing is selected", () => {
    const { container } = render(<Periods />);
    expect(radio("Day").tabIndex).toBe(0);
    expect(surfaces(container)).toHaveLength(0);
  });

  it("selects on click and calls onValueChange once; re-clicking is a no-op", async () => {
    const onValueChange = vi.fn();
    render(<Periods defaultValue="day" onValueChange={onValueChange} />);
    await userEvent.click(radio("Month"));
    expect(radio("Month")).toHaveAttribute("aria-checked", "true");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("month");
    await userEvent.click(radio("Month"));
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("does not change selection when controlled without a new value", async () => {
    const onValueChange = vi.fn();
    render(<Periods value="day" onValueChange={onValueChange} />);
    await userEvent.click(radio("Month"));
    expect(onValueChange).toHaveBeenCalledWith("month");
    expect(radio("Day")).toHaveAttribute("aria-checked", "true");
  });

  it("follows a controlled value", async () => {
    function Controlled() {
      const [v, setV] = useState("day");
      return <Periods value={v} onValueChange={setV} />;
    }
    render(<Controlled />);
    await userEvent.click(radio("Week"));
    expect(radio("Week")).toHaveAttribute("aria-checked", "true");
  });

  it("moves with arrows, wraps, skips disabled, and supports Home/End", async () => {
    render(<Periods defaultValue="day" disableMiddle />);
    const user = userEvent.setup();
    await user.tab();
    expect(radio("Day")).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(radio("Month")).toHaveFocus();
    expect(radio("Month")).toHaveAttribute("aria-checked", "true");

    await user.keyboard("{ArrowRight}");
    expect(radio("Day")).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(radio("Month")).toHaveFocus();

    await user.keyboard("{Home}");
    expect(radio("Day")).toHaveAttribute("aria-checked", "true");
    await user.keyboard("{End}");
    expect(radio("Month")).toHaveAttribute("aria-checked", "true");
  });

  it("flips horizontal arrows in RTL", async () => {
    render(
      <div dir="rtl" style={{ direction: "rtl" }}>
        <Periods defaultValue="day" />
      </div>,
    );
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(radio("Week")).toHaveAttribute("aria-checked", "true");
  });

  it("keeps exactly one surface through rapid changes", async () => {
    const { container } = render(<Periods defaultValue="day" />);
    const user = userEvent.setup();
    for (const name of ["Week", "Month", "Day", "Month", "Week"]) await user.click(radio(name));
    expect(surfaces(container)).toHaveLength(1);
    expect(radio("Week").contains(surfaces(container)[0]!)).toBe(true);
  });

  it("spreads props and className onto the root", () => {
    render(<Periods defaultValue="day" className="custom" data-testid="root" />);
    expect(screen.getByTestId("root")).toHaveClass("custom");
  });
});
