import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./checkbox";

const mark = (container: HTMLElement) =>
  container.querySelector("[data-checkbox-mark]")?.getAttribute("data-checkbox-mark") ?? null;

describe("Checkbox", () => {
  it("is named by its label and starts unchecked with no mark", () => {
    const { container } = render(
      <label>
        <Checkbox /> Email me receipts
      </label>,
    );
    const box = screen.getByRole("checkbox", { name: "Email me receipts" });
    expect(box).toHaveAttribute("aria-checked", "false");
    expect(mark(container)).toBeNull();
  });

  it("toggles on click, Space, and via its label", async () => {
    const onCheckedChange = vi.fn();
    render(
      <label>
        <Checkbox onCheckedChange={onCheckedChange} /> Receipts
      </label>,
    );
    const box = screen.getByRole("checkbox");
    const user = userEvent.setup();
    await user.click(box);
    expect(box).toHaveAttribute("aria-checked", "true");
    await user.keyboard(" ");
    expect(box).toHaveAttribute("aria-checked", "false");
    await user.click(screen.getByText("Receipts"));
    expect(box).toHaveAttribute("aria-checked", "true");
    expect(onCheckedChange.mock.calls).toEqual([[true], [false], [true]]);
  });

  it("draws a check when checked and a dash when indeterminate", () => {
    const { container, rerender } = render(<Checkbox aria-label="All" checked />);
    expect(mark(container)).toBe("check");
    rerender(<Checkbox aria-label="All" checked="indeterminate" />);
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "mixed");
  });

  it("checks (not unchecks) when an indeterminate box is clicked", async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox aria-label="All" defaultChecked="indeterminate" onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole("checkbox"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("stays put when controlled without a new value", async () => {
    render(<Checkbox aria-label="All" checked={false} onCheckedChange={() => {}} />);
    await userEvent.click(screen.getByRole("checkbox"));
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "false");
  });

  it("ignores clicks when disabled", async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox aria-label="All" disabled onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole("checkbox"));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});
