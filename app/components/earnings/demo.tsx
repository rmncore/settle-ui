"use client";

import { Earnings, type EarningsPoint } from "@/components/earnings";

const WEEK: EarningsPoint[] = [
  { label: "Mon", description: "Monday, Dec 7", value: 1240 },
  { label: "Tue", description: "Tuesday, Dec 8", value: 1865 },
  { label: "Wed", description: "Wednesday, Dec 9", value: 1512 },
  { label: "Thu", description: "Thursday, Dec 10", value: 2310 },
  { label: "Fri", description: "Friday, Dec 11", value: 2780 },
  { label: "Sat", description: "Saturday, Dec 12", value: 3415 },
  { label: "Sun", description: "Sunday, Dec 13", value: 2096 },
];

export function EarningsDemo({ compact = false }: { compact?: boolean }) {
  return (
    <Earnings
      title="Earnings"
      caption="Dec 7 – Dec 13, 2026"
      points={WEEK}
      delta={0.14}
      totalLabel="Total this week"
      className={compact ? "w-[min(22rem,calc(100vw-3rem))]" : "w-[min(26rem,calc(100vw-3rem))]"}
    />
  );
}
