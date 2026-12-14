import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ProductTour } from "./product-tour";

const STEPS = [
  { target: "#search", title: "Search everything", body: "Find files and people." },
  { target: "#share", title: "Share in one click", body: "Invite your team." },
];

function Example({ onStepChange = vi.fn() }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" id="search" onClick={() => setOpen(true)}>
        Start tour
      </button>
      <button type="button" id="share">
        Share
      </button>
      <ProductTour steps={STEPS} open={open} onOpenChange={setOpen} onStepChange={onStepChange} />
    </>
  );
}

describe("ProductTour", () => {
  it("walks the steps, announces position, Done ends and returns focus", async () => {
    const onStepChange = vi.fn();
    render(<Example onStepChange={onStepChange} />);
    const start = screen.getByRole("button", { name: "Start tour" });
    await userEvent.click(start);
    const dialog = screen.getByRole("dialog");
    expect(document.getElementById(dialog.getAttribute("aria-labelledby")!)).toHaveTextContent("Step 1 of 2: Search everything");
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByRole("heading", { name: /Share in one click/ })).toBeInTheDocument();
    expect(onStepChange.mock.calls.map((c) => c[0])).toEqual([0, 1]);
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(start).toHaveFocus();
  });

  it("Escape and Skip end the tour", async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole("button", { name: "Start tour" }));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await userEvent.click(screen.getByRole("button", { name: "Start tour" }));
    await userEvent.click(screen.getByRole("button", { name: "Skip tour" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
