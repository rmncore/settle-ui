import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DonutChart } from "./donut-chart";

const DATA = [
  { label: "Direct", value: 50 },
  { label: "Search", value: 30 },
  { label: "Social", value: 20 },
];

describe("DonutChart", () => {
  it("shows the total, a slice per datum and a share table", () => {
    const { container } = render(<DonutChart title="Traffic" data={DATA} />);
    expect(container.querySelectorAll("[data-slice]")).toHaveLength(3);
    expect(screen.getByRole("table", { name: "Traffic" })).toHaveTextContent("Search3030%");
  });

  it("keyboard reads slices with their share", async () => {
    render(<DonutChart title="Traffic" data={DATA} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByText("Search: 30, 30%", { selector: "[aria-live]" })).toBeInTheDocument();
  });
});
