import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SplitButton } from "./split-button";

function Example({ onMain = vi.fn(), onDraft = vi.fn() }) {
  return (
    <SplitButton
      onClick={onMain}
      actions={[
        { label: "Save as draft", onSelect: onDraft },
        { label: "Schedule…", hint: "⌘⇧S", onSelect: () => {} },
        { label: "Archive", onSelect: () => {}, disabled: true },
      ]}
    >
      Publish
    </SplitButton>
  );
}

describe("SplitButton", () => {
  it("main part runs the main action", async () => {
    const onMain = vi.fn();
    render(<Example onMain={onMain} />);
    await userEvent.click(screen.getByRole("button", { name: "Publish" }));
    expect(onMain).toHaveBeenCalledTimes(1);
  });

  it("menu button opens a menu, focuses the first item, arrows wrap past disabled", async () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "More options" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await userEvent.click(trigger);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Save as draft" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: /Schedule/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Save as draft" })).toHaveFocus();
  });

  it("choosing an item runs it, closes and returns focus; Escape closes too", async () => {
    const onDraft = vi.fn();
    render(<Example onDraft={onDraft} />);
    const trigger = screen.getByRole("button", { name: "More options" });
    await userEvent.click(trigger);
    await userEvent.keyboard("{Enter}");
    expect(onDraft).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{ArrowDown}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });
});
