import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PromptInput } from "./prompt-input";

describe("PromptInput", () => {
  it("sends trimmed text on Enter and clears the uncontrolled draft", async () => {
    const onSubmit = vi.fn();
    render(<PromptInput onSubmit={onSubmit} />);
    const box = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(box, "  Compare the two leases  {Enter}");
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith("Compare the two leases");
    expect(box).toHaveValue("");
  });

  it("breaks the line on Shift+Enter instead of sending", async () => {
    const onSubmit = vi.fn();
    render(<PromptInput onSubmit={onSubmit} />);
    const box = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(box, "First{Shift>}{Enter}{/Shift}Second");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(box).toHaveValue("First\nSecond");
  });

  it("cannot send an empty or whitespace draft", async () => {
    const onSubmit = vi.fn();
    render(<PromptInput onSubmit={onSubmit} />);
    expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled();
    await userEvent.type(screen.getByRole("textbox"), "   {Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("turns into Stop while busy", async () => {
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    render(<PromptInput onSubmit={onSubmit} busy onStop={onStop} defaultValue="Draft" />);
    await userEvent.type(screen.getByRole("textbox"), "{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Stop response" }));
    expect(onStop).toHaveBeenCalledOnce();
  });

  it("removes attachments and refocuses the text box", async () => {
    const onRemove = vi.fn();
    render(
      <PromptInput
        onSubmit={() => {}}
        attachments={[{ id: "a", name: "lease-2027.pdf", detail: "1.2 MB" }]}
        onRemoveAttachment={onRemove}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Remove lease-2027.pdf" }));
    expect(onRemove).toHaveBeenCalledExactlyOnceWith("a");
    expect(screen.getByRole("textbox")).toHaveFocus();
  });
});
