"use client";

import { ExpandableRows } from "@/components/expandable-row";

const Detail = ({ lines }: { lines: [string, string][] }) => (
  <dl className="grid grid-cols-[8rem_1fr] gap-y-1.5 rounded-su-md bg-su-surface p-4">
    {lines.map(([k, v]) => (
      <div key={k} className="contents">
        <dt className="text-su-muted">{k}</dt>
        <dd>{v}</dd>
      </div>
    ))}
  </dl>
);

export function ExpandableRowDemo() {
  return (
    <div className="w-full max-w-2xl">
      <ExpandableRows
        headers={["Invoice", "Customer", "Status", "Amount"]}
        template="1fr 1.4fr 1fr 0.8fr"
        defaultOpen={["inv-1042"]}
        items={[
          {
            id: "inv-1042",
            cells: ["INV-1042", "Northwind Studio", "Paid", "$4,200"],
            detail: <Detail lines={[["Paid on", "Dec 8, 2026"], ["Method", "Card ending 4242"], ["Seats", "35 × Pro"]]} />,
          },
          {
            id: "inv-1043",
            cells: ["INV-1043", "Harbour & Co.", "Due", "$1,180"],
            detail: <Detail lines={[["Due", "Dec 31, 2026"], ["Reminder", "Sent Dec 10"], ["Seats", "10 × Pro"]]} />,
          },
          {
            id: "inv-1044",
            cells: ["INV-1044", "Field Guide Press", "Overdue", "$640"],
            detail: <Detail lines={[["Due", "Nov 30, 2026"], ["Reminders", "2 sent"], ["Seats", "8 × Starter"]]} />,
          },
        ]}
      />
    </div>
  );
}
