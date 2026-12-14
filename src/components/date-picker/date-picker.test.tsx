import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "./date-picker";

describe("DatePicker", () => {
  it("shows the label and placeholder; opens a dialog with focus on a day", async () => {
    render(<DatePicker label="Delivery date" defaultMonth="2026-12" />);
    const trigger = screen.getByRole("button", { name: /Delivery date Select a date/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Delivery date" })).toBeInTheDocument();
    await waitFor(() => expect(document.activeElement?.getAttribute("data-date")).toBe("2026-12-01"));
  });

  it("picking a day closes, formats the value and returns focus", async () => {
    const onValueChange = vi.fn();
    render(<DatePicker label="Delivery date" defaultMonth="2026-12" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: /Delivery date/ }));
    await userEvent.click(screen.getByRole("button", { name: /December 18, 2026/ }));
    expect(onValueChange).toHaveBeenCalledWith(["2026-12-18"]);
    const trigger = screen.getByRole("button", { name: /Delivery date/ });
    expect(trigger).toHaveTextContent("Dec 18, 2026");
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("range mode stays open until the end is picked", async () => {
    render(<DatePicker label="Stay" mode="range" defaultMonth="2026-12" />);
    await userEvent.click(screen.getByRole("button", { name: /Stay/ }));
    await userEvent.click(screen.getByRole("button", { name: /December 10, 2026/ }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /December 14, 2026/ }));
    expect(screen.getByRole("button", { name: /Stay/ })).toHaveTextContent(/Dec 10.*14, 2026/);
  });

  it("Escape closes and returns focus", async () => {
    render(<DatePicker label="Delivery date" defaultMonth="2026-12" />);
    const trigger = screen.getByRole("button", { name: /Delivery date/ });
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });
});
