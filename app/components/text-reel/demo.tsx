"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { TextReel } from "@/components/text-reel";
import { cn } from "@/lib/cn";

const NOTES = [
  "Notes 4.2 is rolling out to everyone this week.",
  "Search now finds words inside scanned PDFs and photos.",
  "Shared folders sync up to three times faster on large libraries.",
  "Pin any note to the top of its folder.",
  "Tables keep their column widths when pasted from a spreadsheet.",
  "Offline edits merge cleanly when two devices reconnect.",
  "Fixed a crash when exporting notes with embedded audio.",
  "That's everything in 4.2. Thanks for writing with us.",
];

/** Pace of the demo stream: one note every 1.8s, about reading speed for a short line. */
const NOTE_PACE_MS = 1800;

export function TextReelDemo({ compact = false }: { compact?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const [count, setCount] = useState(1);
  const [paused, setPaused] = useState(false);
  const done = count >= NOTES.length;

  useEffect(() => {
    if (!inView || paused || done) return;
    const id = window.setTimeout(() => setCount((c) => c + 1), NOTE_PACE_MS);
    return () => window.clearTimeout(id);
  }, [inView, paused, done, count]);

  return (
    <section
      ref={ref}
      aria-label="What's new in Notes 4.2"
      className={cn(
        "w-full rounded-su-xl border border-su-border bg-su-surface shadow-su-md",
        compact ? "max-w-sm p-6" : "max-w-xl p-8 sm:p-10",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">What&apos;s new</h2>
          <p className="text-sm text-su-muted">Notes 4.2 · Release notes</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (done) {
              setCount(1);
              setPaused(false);
            } else {
              setPaused((p) => !p);
            }
          }}
          aria-label={done ? "Replay release notes" : paused ? "Resume release notes" : "Pause release notes"}
          className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-su-border px-4 text-sm font-medium text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
        >
          {done ? "Replay" : paused ? "Resume" : "Pause"}
        </button>
      </div>
      <TextReel
        aria-label="Release notes"
        lines={NOTES.slice(0, count)}
        maxVisible={compact ? 3 : 4}
        className={cn(
          "font-medium tracking-tight",
          compact ? "mt-6 text-base leading-snug" : "mt-10 text-xl leading-snug",
        )}
      />
    </section>
  );
}
