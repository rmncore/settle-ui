import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ModelPicker, type ModelOption } from "./model-picker";

const MODELS: ModelOption[] = [
  { value: "atlas", label: "Atlas 3", description: "Best for long documents" },
  { value: "swift", label: "Swift 3", description: "Fast everyday answers", tag: "New" },
  { value: "deep", label: "Deep Reason", description: "Pro plan only", disabled: true },
  { value: "draft", label: "Draft Mini", description: "Cheapest" },
];

describe("ModelPicker", () => {
  it("names the trigger with the current model and opens a listbox", async () => {
    render(<ModelPicker options={MODELS} />);
    const trigger = screen.getByRole("button", { name: "Model: Atlas 3" });
    await userEvent.click(trigger);
    expect(screen.getByRole("listbox", { name: "Model" })).toHaveFocus();
    expect(screen.getByRole("option", { name: /Atlas 3/ })).toHaveAttribute("aria-selected", "true");
  });

  it("skips disabled models with arrows and chooses with Enter", async () => {
    const onValueChange = vi.fn();
    render(<ModelPicker options={MODELS} onValueChange={onValueChange} />);
    screen.getByRole("button").focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("draft");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Model: Draft Mini" })).toHaveFocus();
  });

  it("closes on Escape and refocuses the trigger", async () => {
    render(<ModelPicker options={MODELS} />);
    await userEvent.click(screen.getByRole("button"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(screen.getByRole("button")).toHaveFocus();
  });

  it("jumps by first letter", async () => {
    const onValueChange = vi.fn();
    render(<ModelPicker options={MODELS} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button"));
    await userEvent.keyboard("s{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("swift");
  });
});
