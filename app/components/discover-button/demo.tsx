"use client";

import { DiscoverButton } from "@/components/discover-button";

const SPECS = [
  { term: "Colour temperature", detail: "2700K at dusk to 5000K at noon" },
  { term: "Brightness", detail: "Up to 800 lumens, dims to 1%" },
  { term: "Arm reach", detail: "62 cm, balanced at any angle" },
];

export function DiscoverButtonDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex w-full max-w-xl flex-col items-center text-center">
      <p className="text-sm font-medium text-su-muted">Halden Desk Lamp</p>
      <h2 className="mt-2 text-[clamp(2rem,5vw,3rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-balance">
        Light that follows the sun.
      </h2>
      <p className="mt-4 max-w-md text-su-muted text-pretty">
        Warm in the evening, crisp at midday, set automatically from your location. From $189.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <DiscoverButton href="#lamp-details">Explore the lamp</DiscoverButton>
        <DiscoverButton variant="quiet">Add to bag</DiscoverButton>
      </div>
      {!compact && (
        <dl
          id="lamp-details"
          className="mt-16 grid w-full scroll-mt-24 grid-cols-1 gap-6 border-t border-su-border pt-8 text-start sm:grid-cols-3"
        >
          {SPECS.map((spec) => (
            <div key={spec.term}>
              <dt className="text-sm text-su-muted">{spec.term}</dt>
              <dd className="mt-1 text-sm font-medium text-su-fg">{spec.detail}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
