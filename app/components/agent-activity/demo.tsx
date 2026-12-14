"use client";

import { useEffect, useState } from "react";
import { AgentActivity, type AgentStep } from "@/components/agent-activity";

const SCRIPT: { label: string; details: string[]; duration: string }[] = [
  { label: "Reading your calendar", details: ["Checking 12–16 May"], duration: "0.6s" },
  { label: "Searching flights to Lisbon", details: ["Compared 14 of 40 fares", "Compared 31 of 40 fares", "Compared 40 of 40 fares"], duration: "3.8s" },
  { label: "Checking hotels near Alfama", details: ["9 hotels under €180", "Reading reviews"], duration: "2.9s" },
  { label: "Matching times to your meetings", details: ["Avoiding Tuesday 10:00"], duration: "1.1s" },
  { label: "Writing your options", details: ["Drafting 3 itineraries"], duration: "1.4s" },
];

/** Frames of the scripted run: [step index, detail index]. */
const FRAMES = SCRIPT.flatMap((s, i) => s.details.map((_, d) => [i, d] as const));

function stepsAt(frame: number): AgentStep[] {
  const [current, detail] = FRAMES[Math.min(frame, FRAMES.length - 1)]!;
  const finished = frame >= FRAMES.length;
  return SCRIPT.slice(0, current + 1).map((s, i) => ({
    id: s.label,
    label: s.label,
    duration: s.duration,
    status: finished || i < current ? "done" : "running",
    detail: i === current ? s.details[detail] : undefined,
  }));
}

export function AgentActivityDemo({ compact = false }: { compact?: boolean }) {
  const [run, setRun] = useState(0);
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setFrame((f) => (f > FRAMES.length ? f : f + 1)), 900);
    return () => {
      clearInterval(t);
      setFrame(0);
    };
  }, [run]);

  return (
    <div className="flex w-[min(30rem,calc(100vw-3rem))] flex-col items-center gap-6">
      <AgentActivity title="Planning your Lisbon trip" summary="Found 3 itineraries in 9.8s" steps={stepsAt(frame)} />
      {!compact && (
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="min-h-11 cursor-pointer rounded-full px-4 text-sm font-medium text-su-accent outline-none hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent"
        >
          Run again
        </button>
      )}
    </div>
  );
}
