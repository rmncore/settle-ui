"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/button";
import { cn } from "@/lib/cn";

const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none">
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Cloud = () => (
  <svg viewBox="0 0 16 16" fill="none">
    <path
      d="M4.5 12.5h7a3 3 0 0 0 .4-5.97A4 4 0 0 0 4.1 7.6 2.5 2.5 0 0 0 4.5 12.5Z"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

/** Simulated network: long enough to see the hand-off, short enough not to bore. */
const SAVE_MS = 1600;

export function ButtonDemo({ compact = false }: { compact?: boolean }) {
  const [saving, setSaving] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const run = (set: (v: boolean) => void) => {
    set(true);
    timers.current.push(window.setTimeout(() => set(false), SAVE_MS));
  };

  return (
    <div className={cn("flex flex-col items-center gap-8", compact ? "max-w-xs" : "max-w-xl")}>
      {!compact && (
        <div className="text-center">
          <p className="text-sm text-su-muted">MacBook Air 13″ · Midnight</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight">From $1,099</p>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="accent" loading={checkingOut} loadingLabel="Checking out" onClick={() => run(setCheckingOut)}>
          Buy now
        </Button>
        <Button variant="secondary" iconEnd={<Arrow />}>
          Compare models
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="primary"
          size="sm"
          icon={<Cloud />}
          loading={saving}
          loadingLabel="Saving to iCloud"
          onClick={() => run(setSaving)}
        >
          Save configuration
        </Button>
        <Button variant="ghost" size="sm">
          Share
        </Button>
        {!compact && (
          <Button variant="secondary" size="sm" disabled>
            Sold out in Starlight
          </Button>
        )}
      </div>
    </div>
  );
}
