"use client";

import { useState } from "react";
import { AreaChart } from "@/components/area-chart";
import { SegmentedControl } from "@/components/segmented-control";

/** Two weeks of deterministic visitor counts per view (same length, so the line morphs). */
const DAYS = Array.from({ length: 14 }, (_, i) => `Dec ${i + 1}`);
const SERIES = {
  visitors: DAYS.map((label, i) => ({ label, value: Math.round(3200 + 900 * Math.sin(i / 2) + i * 140) })),
  signups: DAYS.map((label, i) => ({ label, value: Math.round(180 + 60 * Math.cos(i / 2.5) + i * 9) })),
};

export function AreaChartDemo() {
  const [view, setView] = useState<keyof typeof SERIES>("visitors");
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <SegmentedControl.Root aria-label="Metric" value={view} onValueChange={(v) => setView(v as keyof typeof SERIES)} className="self-start">
        <SegmentedControl.Item value="visitors">Visitors</SegmentedControl.Item>
        <SegmentedControl.Item value="signups">Sign-ups</SegmentedControl.Item>
      </SegmentedControl.Root>
      <AreaChart title={view === "visitors" ? "Daily visitors, December" : "Daily sign-ups, December"} data={SERIES[view]} />
    </div>
  );
}
