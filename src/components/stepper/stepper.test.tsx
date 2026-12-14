import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Stepper } from "./stepper";

const STEPS = ["Bag", "Shipping", "Payment", "Review"];

describe("Stepper", () => {
  it("marks the current step and states for screen readers", () => {
    render(<Stepper aria-label="Checkout" steps={STEPS} current={1} />);
    const items = screen.getAllByRole("listitem");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[0]).toHaveTextContent("Bag (completed)");
    expect(items[2]).toHaveAttribute("data-state", "upcoming");
  });

  it("is display-only without onStepClick", () => {
    render(<Stepper steps={STEPS} current={2} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("completed steps become buttons that go back", async () => {
    const onStepClick = vi.fn();
    render(<Stepper steps={STEPS} current={2} onStepClick={onStepClick} />);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "Go back to Shipping" }));
    expect(onStepClick).toHaveBeenCalledWith(1);
  });

  it("current = length marks everything complete", () => {
    render(<Stepper steps={STEPS} current={STEPS.length} />);
    expect(screen.getAllByRole("listitem").every((li) => li.dataset.state === "complete")).toBe(true);
  });
});
