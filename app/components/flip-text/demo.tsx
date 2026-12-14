"use client";

import { useState } from "react";
import { FlipText } from "@/components/flip-text";
import { cn } from "@/lib/cn";

const USES = ["meetings", "manuscripts", "lesson plans", "field notes"];

export function FlipTextDemo({ compact = false }: { compact?: boolean }) {
  const [paused, setPaused] = useState(false);

  return (
    <div className={cn("flex w-full flex-col items-start", compact ? "max-w-xs gap-6" : "max-w-3xl gap-10")}>
      <h2
        className={cn(
          "font-semibold leading-[1.05] tracking-[-0.035em]",
          compact ? "text-4xl" : "text-[clamp(2.75rem,8vw,5.5rem)]",
        )}
      >
        <span className="block text-su-muted">A notebook for</span>{" "}
        <FlipText
          words={USES}
          paused={paused}
          srLabel="meetings, manuscripts, lesson plans and field notes"
        />
      </h2>
      {!compact && (
        <p className="max-w-md text-lg text-pretty text-su-muted">
          Pages that sync before you look up, search that reads your handwriting, and a layout that
          stays out of the way.
        </p>
      )}
      <button
        type="button"
        aria-label={paused ? "Play rotating words" : "Pause rotating words"}
        onClick={() => setPaused((p) => !p)}
        className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-su-border bg-su-surface px-4 text-sm font-medium text-su-muted shadow-su-sm outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
      >
        {paused ? "Play" : "Pause"}
      </button>
    </div>
  );
}
