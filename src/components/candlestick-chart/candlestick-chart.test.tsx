import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CandlestickChart } from "./candlestick-chart";

const DATA = [
  { label: "Mon", open: 100, high: 110, low: 95, close: 108 },
  { label: "Tue", open: 108, high: 109, low: 98, close: 99 },
];

describe("CandlestickChart", () => {
  it("marks direction by shape, not colour alone, and lists OHLC in a table", () => {
    const { container } = render(<CandlestickChart title="ACME" data={DATA} />);
    expect(container.querySelector('[data-candle="up"]')).not.toBeNull();
    expect(container.querySelector('[data-candle="down"]')).not.toBeNull();
    expect(screen.getByRole("table", { name: "ACME" })).toHaveTextContent("Tue$108.00$109.00$98.00$99.00");
  });

  it("keyboard announces a period with direction", async () => {
    render(<CandlestickChart title="ACME" data={DATA} />);
    await userEvent.tab();
    await userEvent.keyboard("{End}");
    expect(screen.getByText(/^Tue: down, open \$108\.00/, { selector: "[aria-live]" })).toBeInTheDocument();
  });
});
