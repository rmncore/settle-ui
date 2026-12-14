"use client";

import type { ReactNode } from "react";
import { Tooltip } from "@/components/tooltip";

const TOOLS: { label: string; tip: string; icon: ReactNode }[] = [
  {
    label: "Bold",
    tip: "Bold  ⌘B",
    icon: <path d="M5 3.5h4a2.25 2.25 0 0 1 0 4.5H5zM5 8h4.5a2.25 2.25 0 0 1 0 4.5H5z" />,
  },
  { label: "Italic", tip: "Italic  ⌘I", icon: <path d="M10 3.5H7M9 12.5H6M8.5 3.5l-1 9" /> },
  {
    label: "Link",
    tip: "Add link  ⌘K",
    icon: <path d="M7 9a2.5 2.5 0 0 0 3.5 0l2-2A2.5 2.5 0 0 0 9 3.5l-.5.5M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.5-.5" />,
  },
  { label: "Comment", tip: "Comment  ⌥⌘M", icon: <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h7A1.5 1.5 0 0 1 13 4.5v5a1.5 1.5 0 0 1-1.5 1.5H7l-3 2.5V11h.5" /> },
];

export function TooltipDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-6 pt-10">
      <div
        role="toolbar"
        aria-label="Formatting"
        className="flex items-center gap-1 rounded-full border border-su-border bg-su-surface p-1 shadow-su-sm"
      >
        {TOOLS.map((t) => (
          <Tooltip key={t.label} content={t.tip}>
            <button
              type="button"
              aria-label={t.label}
              className="grid size-11 cursor-pointer place-items-center rounded-full text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard pointer-fine:hover:bg-su-border pointer-fine:hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
                {t.icon}
              </svg>
            </button>
          </Tooltip>
        ))}
      </div>
      {!compact && <p className="text-sm text-su-muted">Hover slowly, then sweep across: the rest open instantly.</p>}
    </div>
  );
}
