import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MorphingDialog } from "./morphing-dialog";

describe("MorphingDialog", () => {
  it("the card opens a named dialog with the extra content; Escape closes and refocuses the card", async () => {
    render(
      <MorphingDialog title="Studio Display" card={<p>Studio Display</p>}>
        A 27-inch 5K Retina display.
      </MorphingDialog>,
    );
    const card = screen.getByRole("button", { name: "Studio Display" });
    await userEvent.click(card);
    expect(screen.getByRole("dialog", { name: "Studio Display" })).toHaveTextContent("27-inch");
    expect(card).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    // The morph back (and the dialog leaving) needs real layout; e2e covers it.
    await waitFor(() => expect(card).toHaveAttribute("aria-expanded", "false"));
    expect(card).toHaveFocus();
  });
});
