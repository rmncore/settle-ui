import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataTable, type Column } from "./data-table";

interface Order {
  id: string;
  customer: string;
  total: number;
}
const ROWS: Order[] = [
  { id: "A-12", customer: "Maya Chen", total: 240 },
  { id: "A-3", customer: "Leo Park", total: 1200 },
  { id: "A-7", customer: "Ines Duarte", total: 75 },
];
const COLUMNS: Column<Order>[] = [
  { key: "id", header: "Order", sortable: true },
  { key: "customer", header: "Customer", sortable: true },
  { key: "total", header: "Total", sortable: true, align: "end", cell: (r) => `$${r.total}` },
];
const order = () => screen.getAllByRole("row").slice(1).map((r) => within(r).getByRole("rowheader").textContent);

describe("DataTable", () => {
  it("sorts ascending, descending, then off; natural order for ids; aria-sort follows", async () => {
    render(<DataTable caption="Orders" rows={ROWS} columns={COLUMNS} getRowId={(r) => r.id} />);
    const header = screen.getByRole("columnheader", { name: /Order/ });
    await userEvent.click(within(header).getByRole("button"));
    expect(order()).toEqual(["A-3", "A-7", "A-12"]);
    expect(header).toHaveAttribute("aria-sort", "ascending");
    await userEvent.click(within(header).getByRole("button"));
    expect(order()).toEqual(["A-12", "A-7", "A-3"]);
    await userEvent.click(within(header).getByRole("button"));
    expect(header).toHaveAttribute("aria-sort", "none");
    expect(order()).toEqual(["A-12", "A-3", "A-7"]);
  });

  it("filters and shows an empty state", async () => {
    render(<DataTable caption="Orders" rows={ROWS} columns={COLUMNS} getRowId={(r) => r.id} searchText={(r) => r.customer} />);
    await userEvent.type(screen.getByRole("searchbox", { name: "Filter Orders" }), "leo");
    expect(order()).toEqual(["A-3"]);
    expect(screen.getByRole("status")).toHaveTextContent("1 of 3");
    await userEvent.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByText("No matching rows")).toBeInTheDocument();
  });

  it("selects rows and all visible rows", async () => {
    const onSelectedChange = vi.fn();
    render(
      <DataTable caption="Orders" rows={ROWS} columns={COLUMNS} getRowId={(r) => r.id} rowLabel={(r) => r.customer} selectable onSelectedChange={onSelectedChange} />,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Select Leo Park" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["A-3"]);
    expect(screen.getByRole("checkbox", { name: "Select all rows" })).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(expect.arrayContaining(["A-12", "A-3", "A-7"]));
  });
});
