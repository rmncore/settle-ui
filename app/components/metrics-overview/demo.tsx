"use client";

import { MetricsOverview, type Metric } from "@/components/metrics-overview";

const RANGES = [
  { value: "today", label: "Today", caption: "Thursday, Apr 17" },
  { value: "week", label: "Week", caption: "Apr 13 – Apr 17, 2026" },
  { value: "month", label: "Month", caption: "March 18 – April 17, 2026" },
];

const METRICS: Metric[] = [
  {
    id: "commits",
    label: "Commits",
    data: {
      today: { value: 23, delta: 0.09, series: [0, 2, 5, 4, 8, 11, 14, 19, 23] },
      week: { value: 91, delta: 0.12, series: [14, 22, 17, 21, 17] },
      month: { value: 412, delta: 0.04, series: [80, 96, 88, 101, 112, 98, 104] },
    },
  },
  {
    id: "prs",
    label: "Pull requests",
    data: {
      today: { value: 37, delta: 0.21, series: [2, 6, 9, 15, 21, 26, 30, 37] },
      week: { value: 201, delta: 0.08, series: [38, 44, 36, 41, 42] },
      month: { value: 846, delta: -0.03, series: [210, 196, 204, 188, 201, 214, 199] },
    },
  },
  {
    id: "merged",
    label: "Merged",
    data: {
      today: { value: 31, delta: 0.15, series: [1, 4, 8, 12, 19, 24, 27, 31] },
      week: { value: 184, delta: 0.15, series: [31, 40, 35, 38, 40] },
      month: { value: 768, delta: 0.06, series: [170, 182, 176, 190, 188, 197, 193] },
    },
  },
  {
    id: "review",
    label: "Avg. review time",
    invertDelta: true,
    format: { style: "unit", unit: "hour", unitDisplay: "narrow", maximumFractionDigits: 1 },
    data: {
      today: { value: 2.8, delta: -0.22, series: [4.1, 3.9, 3.4, 3.1, 2.9, 2.8] },
      week: { value: 3.4, delta: -0.18, series: [4.6, 4.1, 3.8, 3.5, 3.4] },
      month: { value: 4.1, delta: 0.07, series: [3.6, 3.9, 4.4, 4.2, 4.0, 4.3, 4.1] },
    },
  },
];

export function MetricsOverviewDemo({ compact = false }: { compact?: boolean }) {
  return (
    <MetricsOverview
      title="Overview"
      ranges={RANGES}
      metrics={compact ? METRICS.slice(0, 2) : METRICS}
      defaultValue="week"
      className={compact ? "w-[min(34rem,calc(100vw-3rem))]" : "w-[min(56rem,calc(100vw-3rem))]"}
    />
  );
}
