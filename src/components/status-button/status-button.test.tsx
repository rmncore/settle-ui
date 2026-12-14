import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StatusButton } from "./status-button";

const LABELS = { idle: "Save", loading: "Saving", success: "Saved", error: "Try again" };

describe("StatusButton", () => {
  it("is named by the current label and announces changes outside its name", () => {
    const { rerender } = render(<StatusButton status="idle" labels={LABELS} />);
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    rerender(<StatusButton status="success" labels={LABELS} />);
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    expect(screen.getByRole("button")).toHaveAttribute("data-status", "success");
  });

  it("blocks clicks while loading but stays focusable", async () => {
    const onClick = vi.fn();
    render(<StatusButton status="loading" labels={LABELS} onClick={onClick} />);
    const b = screen.getByRole("button");
    expect(b).toHaveAttribute("aria-busy", "true");
    await userEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
    b.focus();
    expect(b).toHaveFocus();
  });

  it("reserves every state's label so the width can't change", () => {
    const { container } = render(<StatusButton status="idle" labels={LABELS} />);
    const reserved = Array.from(container.querySelectorAll("button > .invisible")).map((n) => n.textContent);
    expect(reserved).toEqual(["Save", "Saving", "Saved", "Try again"]);
  });
});
