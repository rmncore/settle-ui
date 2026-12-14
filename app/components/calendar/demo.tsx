"use client";

import { Calendar } from "@/components/calendar";

/** Weekends are unavailable in this demo, to show disabled days. */
const weekend = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return d === 0 || d === 6;
};

export function CalendarDemo() {
  return (
    <div className="rounded-su-xl border border-su-border bg-su-surface p-4 shadow-su-sm">
      <Calendar mode="range" defaultMonth="2026-12" defaultValue={["2026-12-14", "2026-12-18"]} isDateDisabled={weekend} />
    </div>
  );
}
