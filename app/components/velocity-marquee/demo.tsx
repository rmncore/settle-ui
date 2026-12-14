"use client";

import { VelocityMarquee } from "@/components/velocity-marquee";

const STUDIOS = ["Northwind", "Halden & Co", "Okapi", "Sable Studio", "Marrow", "Tidewater", "Kestrel"];
const NOTES = [
  "Shipped in a weekend",
  "No design debt",
  "Reads like our own code",
  "Keyboard first",
  "Respects reduced motion",
];

export function VelocityMarqueeDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-8">
      <VelocityMarquee aria-label="Studios using settle-ui" className="[--su-marquee-gap:3.5rem]">
        {STUDIOS.map((name) => (
          <span
            key={name}
            className="text-[clamp(1.75rem,4vw,3rem)] font-semibold tracking-[-0.03em] whitespace-nowrap text-su-fg"
          >
            {name}
          </span>
        ))}
      </VelocityMarquee>
      {!compact && (
        <VelocityMarquee aria-label="What people say" direction="right" className="[--su-marquee-gap:0.75rem]">
          {NOTES.map((note) => (
            <span
              key={note}
              className="rounded-full border border-su-border bg-su-surface px-4 py-2 text-sm whitespace-nowrap text-su-muted"
            >
              {note}
            </span>
          ))}
        </VelocityMarquee>
      )}
      {!compact && (
        <p className="text-center text-sm text-su-muted">Scroll the page — down speeds it up, up reverses it.</p>
      )}
    </div>
  );
}
