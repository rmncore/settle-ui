import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Dialog } from "./dialog";

function Example({ role }: { role?: "dialog" | "alertdialog" }) {
  return (
    <Dialog
      role={role}
      title="Delete project?"
      description="This removes all 24 files."
      trigger={(p) => (
        <button type="button" {...p}>
          Delete
        </button>
      )}
      actions={(close) => (
        <button type="button" onClick={close}>
          Cancel
        </button>
      )}
    />
  );
}

describe("Dialog", () => {
  it("opens as a labelled modal with focus inside; Escape closes and returns focus", async () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Delete" });
    await userEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Delete project?" });
    expect(dialog).toHaveAccessibleDescription("This removes all 24 files.");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog.contains(document.activeElement)).toBe(true);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it("actions get close; alertdialog has no close button", async () => {
    const onOpenChange = vi.fn();
    render(<Dialog defaultOpen role="alertdialog" title="Sure?" onOpenChange={onOpenChange} actions={(c) => <button type="button" onClick={c}>No</button>} />);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "No" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
