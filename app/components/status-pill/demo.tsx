"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { RollingNumber } from "@/components/rolling-number";
import { StatusPill } from "@/components/status-pill";

const FILES = [
  { name: "brief-v3.pdf", size: 2.4 },
  { name: "moodboard.fig", size: 18.2 },
  { name: "interviews.zip", size: 41.7 },
];
const TOTAL = FILES.reduce((a, f) => a + f.size, 0);
/** MB uploaded before each file starts (files upload one after another). */
const STARTS = FILES.map((_, i) => FILES.slice(0, i).reduce((a, f) => a + f.size, 0));
/** Demo upload speed in MB per tick. */
const STEP = 1.6;
const TICK_MS = 250;

function Ring({ value }: { value: number }) {
  return (
    <svg viewBox="0 0 20 20" className="size-5 -rotate-90" aria-hidden>
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeOpacity={0.25} strokeWidth={2.5} />
      <motion.circle
        cx="10"
        cy="10"
        r="8"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        initial={false}
        animate={{ pathLength: value }}
        transition={{ duration: TICK_MS / 1000, ease: "linear" }}
      />
    </svg>
  );
}

export function StatusPillDemo() {
  const [sent, setSent] = useState(0);
  const done = sent >= TOTAL;

  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => setSent((s) => Math.min(TOTAL, s + STEP)), TICK_MS);
    return () => window.clearInterval(id);
  }, [done]);

  const pct = Math.floor((sent / TOTAL) * 100);

  return (
    <div className="flex flex-col items-center gap-10">
      <div className="flex h-72 items-start justify-center">
        <StatusPill
          summary={
            <>
              <Ring value={sent / TOTAL} />
              <span className="flex-1 whitespace-nowrap">{done ? "Uploaded 3 files" : "Uploading 3 files"}</span>
              <RollingNumber value={pct / 100} locale="en-US" format={{ style: "percent" }} className="text-su-bg/70" />
            </>
          }
        >
          <ul className="flex flex-col gap-3 pt-2">
            {FILES.map((file, i) => {
              const start = STARTS[i] ?? 0;
              const progress = Math.max(0, Math.min(1, (sent - start) / file.size));
              return (
                <li key={file.name} className="text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="truncate">{file.name}</span>
                    <span className="tabular-nums text-su-bg/60">{file.size.toFixed(1)} MB</span>
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-su-bg/15">
                    <motion.div
                      className="h-full origin-left rounded-full bg-su-bg"
                      initial={false}
                      animate={{ scaleX: progress }}
                      transition={{ duration: TICK_MS / 1000, ease: "linear" }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </StatusPill>
      </div>
      <button
        type="button"
        onClick={() => setSent(0)}
        className="min-h-11 cursor-pointer rounded-full px-4 text-sm font-medium text-su-accent outline-none hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent"
      >
        Restart upload
      </button>
      <span role="status" className="sr-only">
        {done ? "Upload complete" : ""}
      </span>
    </div>
  );
}
