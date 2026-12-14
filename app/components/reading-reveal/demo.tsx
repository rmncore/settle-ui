"use client";

import { ReadingReveal } from "@/components/reading-reveal";

export function ReadingRevealDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "mx-auto max-w-3xl" : "mx-auto max-w-4xl py-[30svh]"}>
      <ReadingReveal
        className={
          compact
            ? "text-[clamp(1.5rem,3vw,2.25rem)] font-semibold leading-[1.2] tracking-[-0.02em]"
            : "text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.15] tracking-[-0.025em]"
        }
      >
        Built for the long afternoon. A battery that outlasts the workday, a screen you can read in
        full sun, and a hinge that opens with one finger. Everything else stays out of the way.
      </ReadingReveal>
    </div>
  );
}
