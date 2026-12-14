import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Combobox } from "./combobox";

const OPTIONS = [
  { value: "us", label: "United States" },
  { value: "uk", label: "United Kingdom" },
  { value: "de", label: "Germany" },
  { value: "jp", label: "Japan" },
];

const input = () => screen.getByRole("combobox", { name: "Country" });

describe("Combobox", () => {
  it("filters as you type and underlines the match", async () => {
    render(<Combobox aria-label="Country" options={OPTIONS} />);
    await userEvent.type(input(), "unit");
    const options = screen.getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(["United States", "United Kingdom"]);
    expect(options[0]!.querySelector("mark")).toHaveTextContent("Unit");
    expect(screen.getByRole("status")).toHaveTextContent("2 results");
  });

  it("arrows move the active option; Enter picks and shows the label", async () => {
    const onValueChange = vi.fn();
    render(<Combobox aria-label="Country" options={OPTIONS} onValueChange={onValueChange} />);
    const user = userEvent.setup();
    await user.type(input(), "unit");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("uk");
    expect(input()).toHaveValue("United Kingdom");
    expect(input()).toHaveAttribute("aria-expanded", "false");
  });

  it("shows an empty state", async () => {
    render(<Combobox aria-label="Country" options={OPTIONS} emptyText="No countries" />);
    await userEvent.type(input(), "zz");
    expect(screen.getByRole("listbox")).toHaveTextContent("No countries");
  });

  it("Escape closes and restores the selected label; a second Escape clears the text", async () => {
    render(<Combobox aria-label="Country" options={OPTIONS} defaultValue="jp" />);
    const user = userEvent.setup();
    await user.click(input());
    await user.keyboard("ger");
    await user.keyboard("{Escape}");
    expect(input()).toHaveValue("Japan");
    await user.keyboard("{Escape}");
    expect(input()).toHaveValue("");
  });

  it("clicking an option picks it", async () => {
    render(<Combobox aria-label="Country" options={OPTIONS} />);
    await userEvent.type(input(), "ja");
    await userEvent.click(screen.getByRole("option", { name: "Japan" }));
    expect(input()).toHaveValue("Japan");
  });
});
