import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Pricing, maxSaving, type PricingPlan } from "./pricing";

const onSelect = vi.fn();
const plans: PricingPlan[] = [
  { id: "free", name: "Personal", price: { monthly: 0, yearly: 0 }, features: ["3 projects"], cta: "Start" },
  { id: "team", name: "Team", price: { monthly: 15, yearly: 12 }, features: ["Unlimited"], cta: "Try Team", featured: true, onSelect },
];
const plan = (id: string) => document.querySelector<HTMLElement>(`[data-plan="${id}"]`)!;

describe("Pricing", () => {
  it("computes the best yearly saving", () => {
    expect(maxSaving(plans)).toBe(20);
    expect(maxSaving([plans[0]!])).toBe(0);
  });

  it("defaults to yearly and shows yearly prices and the billed total", () => {
    render(<Pricing title="Plans" plans={plans} />);
    expect(screen.getByRole("radio", { name: /Yearly, save 20%/ })).toHaveAttribute("aria-checked", "true");
    expect(within(plan("team")).getAllByText("$12").length).toBeGreaterThan(0);
    expect(within(plan("team")).getByText("per month, $144 billed yearly")).toBeInTheDocument();
    expect(within(plan("free")).getByText("Free forever")).toBeInTheDocument();
    expect(within(plan("team")).getByText("Most popular")).toBeInTheDocument();
  });

  it("switching to monthly updates prices and reports the period to CTAs", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Pricing plans={plans} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("radio", { name: "Monthly" }));
    expect(onValueChange).toHaveBeenCalledWith("monthly");
    expect(within(plan("team")).getAllByText("$15").length).toBeGreaterThan(0);
    expect(within(plan("team")).getByText("per month, billed monthly")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try Team" }));
    expect(onSelect).toHaveBeenCalledWith("monthly");
  });
});
