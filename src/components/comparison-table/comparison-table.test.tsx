import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ComparisonTable, isSame } from "./comparison-table";

const PLANS = [
  { id: "free", name: "Free", price: "$0" },
  { id: "pro", name: "Pro", price: "$12" },
];
const FEATURES = [
  { name: "Projects", values: { free: "3", pro: "Unlimited" } },
  { name: "Export", values: { free: true, pro: true } },
  { name: "SSO", values: { free: false, pro: true } },
];

describe("ComparisonTable", () => {
  it("marks values for screen readers and selects a plan", async () => {
    render(<ComparisonTable caption="Plans" plans={PLANS} features={FEATURES} />);
    expect(screen.getByRole("row", { name: /SSO/ })).toHaveTextContent("Not included");
    const pro = screen.getByRole("button", { name: "Compare Pro" });
    await userEvent.click(pro);
    expect(pro).toHaveAttribute("aria-pressed", "true");
  });

  it("'Only differences' hides shared rows", async () => {
    expect(isSame(FEATURES[1]!, PLANS)).toBe(true);
    render(<ComparisonTable caption="Plans" plans={PLANS} features={FEATURES} />);
    await userEvent.click(screen.getByRole("switch", { name: "Only differences" }));
    await waitFor(() => expect(screen.queryByRole("row", { name: /Export/ })).toBeNull());
    expect(screen.getByRole("row", { name: /SSO/ })).toBeInTheDocument();
  });
});
