import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Select } from "./select";

const OPTIONS = [
  { value: "sf", label: "San Francisco" },
  { value: "sea", label: "Seattle", disabled: true },
  { value: "lon", label: "London" },
  { value: "lis", label: "Lisbon" },
];

const combo = () => screen.getByRole("combobox", { name: /Store/ });

describe("Select", () => {
  it("shows the placeholder, is collapsed, and has no listbox until opened", () => {
    render(<Select aria-label="Store" options={OPTIONS} placeholder="Pick a store" />);
    expect(combo()).toHaveTextContent("Pick a store");
    expect(combo()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("click opens; clicking an option selects, closes and keeps focus on the trigger", async () => {
    const onValueChange = vi.fn();
    render(<Select aria-label="Store" options={OPTIONS} onValueChange={onValueChange} />);
    await userEvent.click(combo());
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("option", { name: "London" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("lon");
    expect(combo()).toHaveTextContent("London");
    expect(combo()).toHaveAttribute("aria-expanded", "false");
    expect(combo()).toHaveFocus();
  });

  it("keyboard: opens on ArrowDown at the selection, skips disabled, Enter picks", async () => {
    render(<Select aria-label="Store" options={OPTIONS} defaultValue="sf" />);
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowDown}");
    const active = () => document.getElementById(combo().getAttribute("aria-activedescendant")!);
    expect(active()).toHaveTextContent("San Francisco");
    await user.keyboard("{ArrowDown}");
    expect(active()).toHaveTextContent("London");
    await user.keyboard("{End}");
    expect(active()).toHaveTextContent("Lisbon");
    await user.keyboard("{Enter}");
    expect(combo()).toHaveTextContent("Lisbon");
  });

  it("Escape closes without changing the value", async () => {
    render(<Select aria-label="Store" options={OPTIONS} defaultValue="sf" />);
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{ArrowDown}{ArrowDown}{Escape}");
    expect(combo()).toHaveAttribute("aria-expanded", "false");
    expect(combo()).toHaveTextContent("San Francisco");
  });

  it("typeahead selects by first letters while closed and cycles on repeats", async () => {
    render(<Select aria-label="Store" options={OPTIONS} />);
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("l");
    expect(combo()).toHaveTextContent("London");
    await new Promise((r) => setTimeout(r, 600));
    await user.keyboard("l");
    expect(combo()).toHaveTextContent("Lisbon");
  });

  it("marks the selected option and closes on outside press", async () => {
    render(
      <>
        <Select aria-label="Store" options={OPTIONS} defaultValue="lon" />
        <p>Outside</p>
      </>,
    );
    await userEvent.click(combo());
    expect(screen.getByRole("option", { name: "London" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(screen.getByText("Outside"));
    expect(combo()).toHaveAttribute("aria-expanded", "false");
  });
});
