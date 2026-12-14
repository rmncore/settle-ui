import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ExpandableRows } from "./expandable-row";

const ITEMS = [
  { id: "inv-1", cells: ["INV-1042", "Paid", "$1,200"], detail: <p>Paid by card ending 4242</p> },
  { id: "inv-2", cells: ["INV-1043", "Due", "$480"], detail: <p>Due on 31 Dec</p> },
];

describe("ExpandableRows", () => {
  it("rows are disclosure buttons that reveal a named detail region", async () => {
    render(<ExpandableRows headers={["Invoice", "Status", "Amount"]} items={ITEMS} />);
    const row = screen.getByRole("button", { name: /INV-1042/ });
    expect(row).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "INV-1042 details" })).toHaveTextContent("card ending 4242");
  });

  it("single mode closes the other row", async () => {
    render(<ExpandableRows headers={["Invoice", "Status", "Amount"]} items={ITEMS} multiple={false} defaultOpen={["inv-1"]} />);
    await userEvent.click(screen.getByRole("button", { name: /INV-1043/ }));
    expect(screen.getByRole("button", { name: /INV-1042/ })).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(screen.queryByText(/card ending/)).toBeNull());
  });
});
