"use client";

import { BarChart } from "@/components/bar-chart";

const DATA = [
  { label: "Jul", value: 1240 },
  { label: "Aug", value: 1580 },
  { label: "Sep", value: 1320 },
  { label: "Oct", value: 1910 },
  { label: "Nov", value: 2260 },
  { label: "Dec", value: 2045 },
];

export function BarChartDemo() {
  return (
    <div className="w-full max-w-lg">
      <p className="mb-4 text-sm font-medium">New subscriptions</p>
      <BarChart title="New subscriptions, July to December" data={DATA} />
    </div>
  );
}
