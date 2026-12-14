"use client";

import { useState } from "react";
import { LiveLineChart } from "@/components/live-line-chart";

/** Deterministic pseudo-random walk (no Math.random, so server and client agree). */
function walker(seed = 7) {
  let s = seed;
  let v = 42;
  return () => {
    s = (s * 16807) % 2147483647;
    v = Math.min(88, Math.max(18, v + ((s % 1000) / 1000 - 0.5) * 14));
    return Math.round(v);
  };
}

const START = Array.from({ length: 41 }, (_, i) => Math.round(42 + 12 * Math.sin(i / 3)));

export function LiveLineChartDemo() {
  const [next] = useState(walker);
  return (
    <div className="w-full max-w-lg rounded-su-xl border border-su-border bg-su-surface p-5">
      <LiveLineChart title="API latency, p95" unit="ms" next={next} initial={START} min={0} max={100} />
    </div>
  );
}
