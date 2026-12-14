"use client";

import { FunnelChart } from "@/components/funnel-chart";

export function FunnelChartDemo() {
  return (
    <div className="w-full max-w-lg">
      <FunnelChart
        title="Checkout funnel, last 30 days"
        stages={[
          { label: "Product views", value: 48210 },
          { label: "Added to bag", value: 9380 },
          { label: "Checkout", value: 4120 },
          { label: "Paid", value: 3285 },
        ]}
      />
    </div>
  );
}
