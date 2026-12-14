import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Earnings, type EarningsPoint } from "./earnings";

const points: EarningsPoint[] = [
  { label: "Mon", description: "Monday, Dec 7", value: 100 },
  { label: "Tue", description: "Tuesday, Dec 8", value: 300 },
  { label: "Wed", description: "Wednesday, Dec 9", value: 200 },
];

const headline = () => document.querySelector("[data-earnings-headline]")!.textContent;

describe("Earnings", () => {
  it("shows the total and a labelled slider over the bars", () => {
    render(<Earnings title="Earnings" points={points} delta={0.12} totalLabel="Total this week" />);
    expect(screen.getByRole("region", { name: "Earnings" })).toBeInTheDocument();
    expect(headline()).toContain("$600");
    expect(screen.getByText("Total this week")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Earnings by day" })).toHaveAttribute("aria-valuetext", "Total this week: $600");
    expect(screen.getByText(/up 12% from the previous period/)).toBeInTheDocument();
    expect(document.querySelectorAll("[data-earnings-bar]")).toHaveLength(3);
  });

  it("arrow keys select days and update the headline; Escape returns to the total", async () => {
    const user = userEvent.setup();
    render(<Earnings title="Earnings" points={points} />);
    const slider = screen.getByRole("slider");
    await user.tab();
    expect(slider).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(slider).toHaveAttribute("aria-valuetext", "Tuesday, Dec 8: $300");
    expect(headline()).toContain("$300");
    await user.keyboard("{Home}");
    expect(slider).toHaveAttribute("aria-valuenow", "0");
    expect(headline()).toContain("$100");
    await user.keyboard("{Escape}");
    expect(headline()).toContain("$600");
  });

  it("dims other bars while one is selected", async () => {
    const user = userEvent.setup();
    render(<Earnings title="Earnings" points={points} />);
    await user.tab();
    await user.keyboard("{End}");
    const bars = Array.from(document.querySelectorAll<HTMLElement>("[data-earnings-bar]"));
    expect(bars[2]).toHaveAttribute("data-active");
    expect(Number(bars[0]!.style.opacity)).toBeLessThan(1);
  });

  it("pointer leaving the plot resets to the total", () => {
    render(<Earnings title="Earnings" points={points} />);
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "Home" });
    expect(headline()).toContain("$100");
    fireEvent.pointerLeave(slider);
    expect(headline()).toContain("$600");
  });

  it("renders an empty state with no points", () => {
    render(<Earnings title="Earnings" points={[]} />);
    expect(screen.getByText("No earnings in this period")).toBeInTheDocument();
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
  });
});
