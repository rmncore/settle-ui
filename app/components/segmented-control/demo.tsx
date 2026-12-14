"use client";

import { useState } from "react";
import { RollingNumber } from "@/components/rolling-number";
import { SegmentedControl } from "@/components/segmented-control";

const RANGES = {
  day: { label: "Today", steps: 6214 },
  week: { label: "This week", steps: 8412 },
  month: { label: "This month", steps: 7960 },
  year: { label: "This year", steps: 9105 },
} as const;

type Range = keyof typeof RANGES;

export function SegmentedControlDemo() {
  const [range, setRange] = useState<Range>("week");
  const current = RANGES[range];

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-10 text-center">
      <SegmentedControl.Root
        aria-label="Time range"
        value={range}
        onValueChange={(v) => setRange(v as Range)}
        className="w-full"
      >
        <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
        <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
        <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
        <SegmentedControl.Item value="year">Year</SegmentedControl.Item>
      </SegmentedControl.Root>
      <div>
        <p className="text-sm text-su-muted">Average daily steps · {current.label}</p>
        <RollingNumber
          value={current.steps}
          locale="en-US"
          className="mt-2 text-6xl font-semibold tracking-tight"
        />
      </div>
    </div>
  );
}
