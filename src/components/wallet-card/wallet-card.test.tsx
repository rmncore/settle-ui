import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WalletCard } from "./wallet-card";

const props = { name: "Everyday", balance: 4826.17, holder: "Mira Okafor", last4: "4821", expiry: "09/29" };

describe("WalletCard", () => {
  it("labels the card and shows the balance and last four digits", () => {
    render(<WalletCard {...props} />);
    expect(screen.getByRole("region", { name: "Everyday card ending 4821" })).toBeInTheDocument();
    expect(screen.getByText("$4,826.17")).toBeInTheDocument();
  });

  it("hides and shows the balance", async () => {
    const user = userEvent.setup();
    const onHiddenChange = vi.fn();
    render(<WalletCard {...props} onHiddenChange={onHiddenChange} />);
    await user.click(screen.getByRole("button", { name: "Hide balance" }));
    expect(onHiddenChange).toHaveBeenCalledWith(true);
    expect(screen.getByText("Balance hidden")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show balance" })).toBeInTheDocument();
  });

  it("turning over makes the back reachable and the front inert", async () => {
    const user = userEvent.setup();
    render(<WalletCard {...props} />);
    const back = document.querySelector<HTMLElement>("[data-wallet-back]")!;
    expect(back).toHaveAttribute("inert");
    await user.click(screen.getByRole("button", { name: "Card details" }));
    expect(back).not.toHaveAttribute("inert");
    expect(document.querySelector("[data-wallet-flip]")).toHaveAttribute("data-flipped");
    expect(screen.getByText("09/29")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show front" })).toBeInTheDocument();
  });

  it("supports controlled flipped state", () => {
    render(<WalletCard {...props} flipped />);
    expect(document.querySelector("[data-wallet-flip]")).toHaveAttribute("data-flipped");
  });
});
