import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SelectionAction, SelectionBar } from "./selection-bar";

describe("SelectionBar", () => {
  it("appears with a selection, announces the count, and leaves when cleared", async () => {
    const onClear = vi.fn();
    const { rerender } = render(
      <SelectionBar count={0} onClear={onClear}>
        <SelectionAction>Delete</SelectionAction>
      </SelectionBar>,
    );
    expect(screen.queryByRole("toolbar")).toBeNull();
    rerender(
      <SelectionBar count={3} noun={(n) => (n === 1 ? "photo" : "photos")} onClear={onClear}>
        <SelectionAction>Delete</SelectionAction>
      </SelectionBar>,
    );
    expect(screen.getByRole("toolbar", { name: "Selection actions" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("3 photos");
    await userEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(onClear).toHaveBeenCalledTimes(1);
    rerender(
      <SelectionBar count={0} onClear={onClear}>
        <SelectionAction>Delete</SelectionAction>
      </SelectionBar>,
    );
    await waitFor(() => expect(screen.queryByRole("toolbar")).toBeNull());
  });
});
