"use client";

import { ActivityHeatmap } from "@/components/activity-heatmap";

/** 26 weeks ending 2026-12-12, with deterministic counts (busier midweek, quieter weekends). */
const START = Date.UTC(2026, 5, 14);
const DAYS = Array.from({ length: 182 }, (_, i) => {
  const d = new Date(START + i * 86_400_000);
  const dow = d.getUTCDay();
  const base = dow === 0 || dow === 6 ? 0 : 3;
  const wave = Math.round(3 * Math.sin(i / 9) + ((i * 37) % 7) - 2);
  return { date: d.toISOString().slice(0, 10), count: Math.max(0, base + wave) };
});

export function ActivityHeatmapDemo() {
  return (
    <div className="w-full max-w-2xl">
      <p className="mb-4 text-sm font-medium">Commits, last six months</p>
      <ActivityHeatmap title="Commits over the last six months" days={DAYS} noun={(n) => (n === 1 ? "commit" : "commits")} />
    </div>
  );
}
