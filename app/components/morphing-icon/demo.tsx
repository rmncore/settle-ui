"use client";

import { useEffect, useRef, useState } from "react";
import { MorphingIcon } from "@/components/morphing-icon";

const ICONS = {
  copy: (
    <svg viewBox="0 0 16 16" fill="none">
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 16 16" fill="none">
      <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

/** How long "Copied" shows before reverting. */
const COPIED_MS = 1600;

export function MorphingIconDemo() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    const t = timer;
    return () => window.clearTimeout(t.current);
  }, []);

  return (
    <div className="flex items-center gap-3 rounded-full border border-su-border bg-su-surface py-1.5 ps-4 pe-1.5 shadow-su-sm">
      <code className="font-mono text-sm text-su-muted">npm i motion</code>
      <button
        type="button"
        aria-label={copied ? "Copied" : "Copy command"}
        onClick={() => {
          setCopied(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
        }}
        className="grid size-9 cursor-pointer place-items-center rounded-full text-su-fg outline-none hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent"
      >
        <MorphingIcon current={copied ? "check" : "copy"} icons={ICONS} />
      </button>
      <span role="status" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </div>
  );
}
