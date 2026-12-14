"use client";

import { UptimeBars, type UptimeDay } from "@/components/uptime-bars";

/** Deterministic pseudo-random so server and client render the same history. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function history(seed: number, days: number, incidents: number[]): UptimeDay[] {
  const rand = seeded(seed);
  const end = Date.UTC(2026, 11, 12);
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(end - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10);
    const r = rand();
    if (incidents.includes(i)) return { date, status: "outage" as const, uptime: 0.93 + r * 0.03 };
    if (r > 0.94) return { date, status: "degraded" as const, uptime: 0.985 + r * 0.01 };
    return { date, status: "operational" as const, uptime: 1 };
  });
}

const SERVICES = [
  { name: "Component registry", days: history(7, 60, [41]) },
  { name: "Docs and previews", days: history(19, 60, []) },
  { name: "Install API", days: history(3, 60, [12, 13]) },
];

export function UptimeBarsDemo({ compact = false }: { compact?: boolean }) {
  const services = compact ? SERVICES.slice(0, 2) : SERVICES;
  return (
    <div className="w-[min(34rem,calc(100vw-3rem))] rounded-su-xl border border-su-border bg-su-surface p-6 shadow-su-sm">
      <div className="flex items-baseline justify-between">
        <h3 className="text-base font-semibold tracking-tight">System status</h3>
        <span className="text-xs text-su-muted">Last 60 days</span>
      </div>
      <div className="mt-6 flex flex-col gap-8">
        {services.map((s) => (
          <UptimeBars key={s.name} name={s.name} days={s.days} />
        ))}
      </div>
    </div>
  );
}
