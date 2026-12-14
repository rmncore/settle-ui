import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Sheet, type SheetRootProps } from "./sheet";

function Example(props: Partial<SheetRootProps>) {
  return (
    <div data-testid="page">
      <Sheet.Root {...props}>
        <Sheet.Trigger>Filters</Sheet.Trigger>
        <Sheet.Content>
          <Sheet.Title>Filters</Sheet.Title>
          <Sheet.Description>Narrow down 128 products.</Sheet.Description>
          <Sheet.Body>
            <label>
              Max price <input type="number" />
            </label>
          </Sheet.Body>
          <Sheet.Close>Done</Sheet.Close>
        </Sheet.Content>
      </Sheet.Root>
    </div>
  );
}

describe("Sheet", () => {
  it("is closed initially and the trigger advertises a dialog", () => {
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Filters" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens a named, described modal dialog, focuses inside and makes the page inert", async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole("button", { name: "Filters" }));
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Narrow down 128 products.");
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(screen.getByTestId("page").parentElement).toHaveAttribute("inert");
  });

  it("Escape closes, removes inert and returns focus to the trigger", async () => {
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole("button", { name: "Filters" });
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(screen.getByTestId("page").parentElement).not.toHaveAttribute("inert");
    expect(trigger).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("Tab wraps inside the sheet", async () => {
    render(<Example defaultOpen />);
    const user = userEvent.setup();
    const input = screen.getByRole("spinbutton");
    const done = screen.getByRole("button", { name: "Done" });
    await waitFor(() => expect(input).toHaveFocus());
    await user.tab();
    expect(done).toHaveFocus();
    await user.tab();
    expect(input).toHaveFocus();
    await user.tab({ shift: true });
    expect(done).toHaveFocus();
  });

  it("the Close part and the scrim close it", async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole("button", { name: "Filters" }));
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    await userEvent.click(screen.getByRole("button", { name: "Filters" }));
    await userEvent.click(document.querySelector<HTMLElement>("[data-sheet-scrim]")!);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("controlled: stays open until the parent closes it", async () => {
    render(<Example open onOpenChange={() => {}} />);
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
