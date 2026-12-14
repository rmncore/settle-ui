import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StatusPill } from "./status-pill";

function Upload(props: Partial<Parameters<typeof StatusPill>[0]>) {
  return (
    <div>
      <StatusPill summary="Uploading 3 files" {...props}>
        <p>brief.pdf</p>
      </StatusPill>
      <p>Outside</p>
    </div>
  );
}

const trigger = () => screen.getByRole("button", { name: "Uploading 3 files" });
const details = () => screen.queryByRole("region", { name: "Details" });

describe("StatusPill", () => {
  it("toggles aria-expanded and the details it controls", async () => {
    render(<Upload />);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(details()).not.toBeInTheDocument();
    await userEvent.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(details()).toHaveAttribute("id", trigger().getAttribute("aria-controls"));
    expect(details()).toHaveTextContent("brief.pdf");
  });

  it("is controllable", async () => {
    const onExpandedChange = vi.fn();
    render(<Upload expanded={false} onExpandedChange={onExpandedChange} />);
    await userEvent.click(trigger());
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("collapses on Escape and keeps focus on the trigger", async () => {
    render(<Upload defaultExpanded />);
    trigger().focus();
    await userEvent.keyboard("{Escape}");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).toHaveFocus();
  });

  it("collapses on pointer down outside, not inside", () => {
    render(<Upload defaultExpanded />);
    fireEvent.pointerDown(screen.getByText("brief.pdf"));
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    fireEvent.pointerDown(screen.getByText("Outside"));
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("never duplicates the details through rapid toggling", async () => {
    render(<Upload />);
    const user = userEvent.setup();
    for (let i = 0; i < 7; i++) await user.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(screen.getAllByRole("region", { name: "Details" })).toHaveLength(1));
    await user.click(trigger());
    await waitFor(() => expect(details()).not.toBeInTheDocument());
  });
});
