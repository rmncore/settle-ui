import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FunnelChart } from "./funnel-chart";

const STAGES = [
  { label: "Visited", value: 10000 },
  { label: "Signed up", value: 2500 },
  { label: "Paid", value: 500 },
];

describe("FunnelChart", () => {
  it("widths are relative to the first stage; step conversion in the table", () => {
    const { container } = render(<FunnelChart title="Checkout" stages={STAGES} />);
    const bars = container.querySelectorAll<HTMLElement>("[data-stage]");
    expect(bars[1]!.style.width).toBe("25%");
    expect(screen.getByRole("table", { name: "Checkout" })).toHaveTextContent("Paid50020%");
  });

  it("keyboard reads stages against the top", async () => {
    render(<FunnelChart title="Checkout" stages={STAGES} />);
    await userEvent.tab();
    await userEvent.keyboard("{End}");
    expect(screen.getByText("Paid: 500, 5% of Visited", { selector: "[aria-live]" })).toBeInTheDocument();
  });
});
