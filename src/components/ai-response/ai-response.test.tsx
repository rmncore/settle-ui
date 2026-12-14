import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AiResponse } from "./ai-response";

describe("AiResponse", () => {
  it("does not animate text that was there on mount, only words added later", () => {
    const { container, rerender } = render(<AiResponse text="The lease runs" status="streaming" />);
    expect(container.querySelectorAll("[data-ai-word]")).toHaveLength(0);
    rerender(<AiResponse text="The lease runs until March 2028." status="streaming" />);
    expect(container.querySelectorAll('[data-ai-word="new"]')).toHaveLength(3);
    expect(container.querySelector("[data-ai-caret]")).toBeInTheDocument();
  });

  it("is busy while streaming and announces completion once", () => {
    const { rerender } = render(<AiResponse text="Partial" status="streaming" />);
    expect(screen.getByRole("article")).toHaveAttribute("aria-busy", "true");
    rerender(<AiResponse text="Partial answer." status="done" />);
    expect(screen.getByRole("article")).toHaveAttribute("aria-busy", "false");
    expect(screen.getByRole("status")).toHaveTextContent("Response complete");
  });

  it("opens the reasoning disclosure", async () => {
    render(<AiResponse text="Yes." reasoning="Checked clause 4.2." thoughtFor="6 seconds" />);
    const toggle = screen.getByRole("button", { name: /Thought for 6 seconds/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Checked clause 4.2.")).toBeInTheDocument();
  });

  it("copies the answer and confirms", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    const onCopied = vi.fn();
    render(<AiResponse text="Two weeks' notice." onCopied={onCopied} />);
    await user.click(screen.getByRole("button", { name: "Copy response" }));
    expect(writeText).toHaveBeenCalledWith("Two weeks' notice.");
    expect(onCopied).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });

  it("shows the error with a retry", async () => {
    const onRetry = vi.fn();
    render(<AiResponse text="Half" status="error" onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("stopped before it finished");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
