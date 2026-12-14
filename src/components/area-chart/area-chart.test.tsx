import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AreaChart } from "./area-chart";

const DATA = ["Mon", "Tue", "Wed", "Thu"].map((label, i) => ({ label, value: [120, 180, 90, 200][i]! }));

describe("AreaChart", () => {
  it("draws a line through every point and a data table", () => {
    const { container } = render(<AreaChart title="Visitors" data={DATA} />);
    expect(container.querySelector("[data-line]")!.getAttribute("d")!.match(/[ML]/g)).toHaveLength(4);
    expect(screen.getByRole("table", { name: "Visitors" })).toHaveTextContent("Thu200");
  });

  it("keyboard moves the crosshair and announces the point", async () => {
    const { container } = render(<AreaChart title="Visitors" data={DATA} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByText("Tue: 180", { selector: "[aria-live]" })).toBeInTheDocument();
    expect(container.querySelector("[data-crosshair]")).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    expect(container.querySelector("[data-crosshair]")).toBeNull();
  });
});
