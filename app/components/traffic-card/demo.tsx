"use client";

import { TrafficCard, type TrafficRange, type TrafficSource } from "@/components/traffic-card";

const SOURCES: TrafficSource[] = [
  { id: "search", label: "Search" },
  { id: "direct", label: "Direct" },
  { id: "social", label: "Social" },
  { id: "referral", label: "Referral" },
];

const RANGES: TrafficRange[] = [
  { value: "7d", label: "7D", caption: "Visits, last 7 days", visits: { search: 18420, direct: 9310, social: 4870, referral: 2140 } },
  { value: "30d", label: "30D", caption: "Visits, last 30 days", visits: { search: 71250, direct: 42980, social: 31470, referral: 8120 } },
  { value: "90d", label: "90D", caption: "Visits, last 90 days", visits: { search: 198400, direct: 151200, social: 64300, referral: 40150 } },
];

export function TrafficCardDemo({ compact = false }: { compact?: boolean }) {
  return (
    <TrafficCard
      title="Traffic"
      sources={SOURCES}
      ranges={RANGES}
      defaultValue="30d"
      className={compact ? "w-[min(24rem,calc(100vw-3rem))]" : "w-[min(28rem,calc(100vw-3rem))]"}
    />
  );
}
