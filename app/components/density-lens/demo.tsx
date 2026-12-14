"use client";

import { DensityLens } from "@/components/density-lens";

/** A dense, deterministic month of daily requests (no randomness, so SSR matches). */
const DAYS = Array.from({ length: 60 }, (_, i) => 40 + Math.round(30 * Math.sin(i / 4) + 18 * Math.sin(i / 1.7) + (i % 7) * 3));
const MAX = Math.max(...DAYS);

export function DensityLensDemo() {
  return (
    <div className="flex flex-col items-center gap-3">
      <DensityLens className="rounded-su-lg border border-su-border bg-su-surface p-5">
        <p className="text-xs text-su-muted">Requests per day · last 60 days</p>
        <svg viewBox="0 0 300 100" className="mt-3 h-32 w-80" role="img" aria-label={`Daily requests over 60 days, peaking at ${MAX}`}>
          {DAYS.map((d, i) => (
            <rect key={i} x={i * 5} y={100 - (d / MAX) * 96} width={3.4} height={(d / MAX) * 96} rx={1} fill="var(--su-fg)" opacity={0.75} />
          ))}
        </svg>
      </DensityLens>
      <p className="text-xs text-su-muted">Hover the chart with a mouse.</p>
    </div>
  );
}
