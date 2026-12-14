import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ExpandingSearch } from "./expanding-search";

describe("ExpandingSearch", () => {
  it("opens into a focused field, searches on Enter, Escape folds and refocuses", async () => {
    const onSearch = vi.fn();
    render(<ExpandingSearch onSearch={onSearch} />);
    const button = screen.getByRole("button", { name: "Search" });
    expect(screen.getByRole("searchbox", { hidden: true })).toHaveAttribute("tabindex", "-1");
    await userEvent.click(button);
    const input = screen.getByRole("searchbox", { name: "Search" });
    await vi.waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, " studio display {Enter}");
    expect(onSearch).toHaveBeenCalledWith("studio display");
    await userEvent.keyboard("{Escape}");
    expect(input).toHaveValue("");
    expect(screen.getByRole("button", { name: "Search" })).toHaveFocus();
    expect(screen.getByRole("search")).toHaveAttribute("data-state", "closed");
  });
});
