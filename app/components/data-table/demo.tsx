"use client";

import { Badge } from "@/components/badge";
import { DataTable, type Column } from "@/components/data-table";

interface Order {
  id: string;
  customer: string;
  status: "Paid" | "Refunded" | "Pending";
  total: number;
  date: string;
}

const ORDERS: Order[] = [
  { id: "NW-1042", customer: "Maya Chen", status: "Paid", total: 1299, date: "2026-12-11" },
  { id: "NW-1043", customer: "Leo Park", status: "Pending", total: 249, date: "2026-12-11" },
  { id: "NW-1044", customer: "Ines Duarte", status: "Paid", total: 89, date: "2026-12-10" },
  { id: "NW-1045", customer: "Sam Ortiz", status: "Refunded", total: 499, date: "2026-12-10" },
  { id: "NW-1046", customer: "Priya Nair", status: "Paid", total: 2199, date: "2026-12-09" },
  { id: "NW-1047", customer: "Tom Becker", status: "Paid", total: 59, date: "2026-12-08" },
  { id: "NW-1048", customer: "Ana Lima", status: "Pending", total: 799, date: "2026-12-08" },
];

const money = new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

const COLUMNS: Column<Order>[] = [
  { key: "id", header: "Order", sortable: true },
  { key: "customer", header: "Customer", sortable: true },
  {
    key: "status",
    header: "Status",
    sortable: true,
    cell: (o) => <Badge tone={o.status === "Paid" ? "accent" : o.status === "Pending" ? "neutral" : "outline"}>{o.status}</Badge>,
  },
  { key: "date", header: "Date", sortable: true, cell: (o) => day.format(new Date(`${o.date}T00:00:00Z`)) },
  { key: "total", header: "Total", sortable: true, align: "end", cell: (o) => money.format(o.total) },
];

export function DataTableDemo() {
  return (
    <div className="w-full max-w-3xl">
      <DataTable
        caption="Recent orders"
        rows={ORDERS}
        columns={COLUMNS}
        getRowId={(o) => o.id}
        rowLabel={(o) => `${o.id}, ${o.customer}`}
        searchText={(o) => `${o.id} ${o.customer} ${o.status}`}
        selectable
      />
    </div>
  );
}
