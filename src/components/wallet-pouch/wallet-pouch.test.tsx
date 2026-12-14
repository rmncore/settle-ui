import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { WalletPouch } from "./wallet-pouch";

const accounts = [
  { id: "everyday", name: "Everyday", balance: 1000, last4: "4821" },
  { id: "savings", name: "Savings", balance: 2500 },
];
const total = () => document.querySelector("[data-pouch-total]")!.textContent;

const touch = () => act(() => mockMatchMedia(() => false));

describe("WalletPouch", () => {
  afterEach(() => act(() => mockMatchMedia((q) => q.includes("hover: hover"))));

  it("shows the total and keeps the cards out of reach while closed", () => {
    render(<WalletPouch accounts={accounts} />);
    expect(screen.getByRole("region", { name: "Wallet" })).toBeInTheDocument();
    expect(total()).toContain("$3,500.00");
    expect(document.querySelector("[data-pouch-cards]")).toHaveAttribute("inert");
    expect(screen.getByRole("button", { name: "Show cards" })).toHaveAttribute("aria-expanded", "false");
  });

  it("the toggle opens the pouch; picking a card shows its balance; picking again returns to total", async () => {
    touch();
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<WalletPouch accounts={accounts} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("button", { name: "Show cards" }));
    expect(screen.getByRole("group", { name: "Accounts" })).not.toHaveAttribute("inert");
    const savings = screen.getByRole("button", { name: /Savings/ });
    await user.click(savings);
    expect(onValueChange).toHaveBeenLastCalledWith("savings");
    expect(savings).toHaveAttribute("aria-pressed", "true");
    expect(total()).toContain("$2,500.00");
    expect(screen.getByText("Account balance")).toBeInTheDocument();
    await user.click(savings);
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(total()).toContain("$3,500.00");
  });

  it("Escape closes and returns focus to the toggle", async () => {
    touch();
    const user = userEvent.setup();
    render(<WalletPouch accounts={accounts} />);
    await user.click(screen.getByRole("button", { name: "Show cards" }));
    await user.tab();
    expect(screen.getByRole("button", { name: /Everyday/ })).toHaveFocus();
    await user.keyboard("{Escape}");
    const toggle = screen.getByRole("button", { name: "Show cards" });
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("with a mouse, hovering opens; tucking away holds until the pointer leaves", async () => {
    const user = userEvent.setup();
    render(<WalletPouch accounts={accounts} />);
    const frame = document.querySelector<HTMLElement>("[data-wallet-pouch]")!;
    await user.hover(frame);
    expect(frame).toHaveAttribute("data-open");
    await user.click(screen.getByRole("button", { name: "Tuck cards away" }));
    expect(frame).not.toHaveAttribute("data-open");
    await user.unhover(frame);
    await user.hover(frame);
    expect(frame).toHaveAttribute("data-open");
  });
});
