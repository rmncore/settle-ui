import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BranchingMenu } from "./branching-menu";

const build = (onDark = vi.fn()) => [
  { label: "New file", hint: "⌘N", onSelect: () => {} },
  { label: "Appearance", items: [{ label: "Light", onSelect: () => {} }, { label: "Dark", onSelect: onDark }] },
];

describe("BranchingMenu", () => {
  it("opens with focus on the first item; ArrowRight drills in, ArrowLeft goes back", async () => {
    render(<BranchingMenu trigger="Settings" items={build()} />);
    await userEvent.click(screen.getByRole("button", { name: "Settings" }));
    expect(screen.getByRole("menuitem", { name: /New file/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{ArrowRight}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Light" })).toHaveFocus());
    expect(screen.getByRole("menuitem", { name: /Back to\s*Appearance/ })).toBeInTheDocument();
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /New file/ })).toHaveFocus());
  });

  it("choosing a leaf runs it, closes and refocuses the trigger", async () => {
    const onDark = vi.fn();
    render(<BranchingMenu trigger="Settings" items={build(onDark)} />);
    const trigger = screen.getByRole("button", { name: "Settings" });
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("menuitem", { name: "Appearance" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Dark" }));
    expect(onDark).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
