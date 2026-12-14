"use client";

import { CursorArea } from "@/components/cursor-follower";

const WORK = [
  { title: "Harbour", kind: "Film", cursor: "Play" },
  { title: "Field Guide", kind: "Book", cursor: "Read" },
  { title: "Northwind", kind: "Identity", cursor: "View" },
];

export function CursorFollowerDemo() {
  return (
    <CursorArea className="w-full max-w-lg rounded-su-xl border border-su-border bg-su-surface p-3">
      <ul>
        {WORK.map((w) => (
          <li key={w.title}>
            <a
              href={`#${w.title}`}
              data-cursor={w.cursor}
              className="flex items-baseline justify-between rounded-su-md px-4 py-5 outline-none focus-visible:ring-2 focus-visible:ring-su-accent"
            >
              <span className="text-xl font-semibold tracking-tight">{w.title}</span>
              <span className="text-sm text-su-muted">{w.kind}</span>
            </a>
          </li>
        ))}
      </ul>
    </CursorArea>
  );
}
