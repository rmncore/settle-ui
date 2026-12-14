import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BarChart } from "./bar-chart";

const DATA = [
  { label: "Jan", value: 1200 },
  { label: "Feb", value: 1850 },
  { label: "Mar", value: 940 },
];

describe("BarChart", () => {
  it("exposes the numbers as a table and the chart as a labelled group", () => {
    render(<BarChart title="Monthly signups" data={DATA} />);
    expect(screen.getByRole("group", { name: /Monthly signups/ })).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Monthly signups" })).toHaveTextContent("1,850");
  });

  it("arrow keys read values; Home/End jump", async () => {
    render(<BarChart title="Monthly signups" data={DATA} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByText("Jan: 1,200", { selector: "[aria-live]" })).toBeInTheDocument();
    await userEvent.keyboard("{End}");
    expect(screen.getByText("Mar: 940", { selector: "[aria-live]" })).toBeInTheDocument();
  });

  it("bars are sized against a nice axis maximum", () => {
    const { container } = render(<BarChart title="t" data={DATA} />);
    expect((container.querySelectorAll<HTMLElement>("[data-bar]")[1]!).style.height).toBe("92.5%");
  });
});
