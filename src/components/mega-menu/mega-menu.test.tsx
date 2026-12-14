import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MegaMenu } from "./mega-menu";

const SECTIONS = [
  { label: "Products", content: <a href="#laptops">Laptops</a> },
  { label: "Support", content: <a href="#repairs">Repairs</a> },
];

describe("MegaMenu", () => {
  it("disclosure: click toggles, inactive panels are inert", async () => {
    render(<MegaMenu sections={SECTIONS} />);
    const products = screen.getByRole("button", { name: "Products" });
    expect(products).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(products);
    expect(products).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById(products.getAttribute("aria-controls")!)).not.toHaveAttribute("inert");
    expect(screen.getByText("Repairs").closest("[data-mega-panel]")).toHaveAttribute("inert");
  });

  it("mouse hover switches sections; touch doesn't open", () => {
    render(<MegaMenu sections={SECTIONS} />);
    const [products, support] = screen.getAllByRole("button");
    fireEvent.pointerEnter(products!, { pointerType: "touch" });
    expect(products).toHaveAttribute("aria-expanded", "false");
    fireEvent.pointerEnter(products!, { pointerType: "mouse" });
    fireEvent.pointerEnter(support!, { pointerType: "mouse" });
    expect(support).toHaveAttribute("aria-expanded", "true");
    expect(products).toHaveAttribute("aria-expanded", "false");
  });

  it("Escape closes and returns focus to the trigger", async () => {
    render(<MegaMenu sections={SECTIONS} />);
    const products = screen.getByRole("button", { name: "Products" });
    await userEvent.click(products);
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Support" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(products).toHaveFocus();
    expect(products).toHaveAttribute("aria-expanded", "false");
  });
});
