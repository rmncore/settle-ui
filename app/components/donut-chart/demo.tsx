"use client";

import { DonutChart } from "@/components/donut-chart";

export function DonutChartDemo() {
  return (
    <DonutChart
      title="Storage used, 214 GB"
      totalLabel="GB used"
      data={[
        { label: "Photos", value: 96 },
        { label: "Documents", value: 48 },
        { label: "Mail", value: 34 },
        { label: "Backups", value: 24 },
        { label: "Other", value: 12 },
      ]}
    />
  );
}
