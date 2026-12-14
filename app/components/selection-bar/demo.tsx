"use client";

import { useState } from "react";
import { SelectionAction, SelectionBar } from "@/components/selection-bar";

const PHOTOS = ["Lisbon", "Kyoto", "Oslo", "Cusco", "Hanoi", "Porto"];

export function SelectionBarDemo() {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (p: string) => setPicked((s) => (s.includes(p) ? s.filter((x) => x !== p) : [...s, p]));
  return (
    <div className="relative h-80 w-full max-w-md overflow-hidden rounded-su-xl border border-su-border bg-su-bg p-4">
      <ul className="grid grid-cols-3 gap-2">
        {PHOTOS.map((p) => (
          <li key={p}>
            <button
              type="button"
              aria-pressed={picked.includes(p)}
              onClick={() => toggle(p)}
              className="flex h-20 w-full cursor-pointer items-end rounded-su-md bg-su-border p-2 text-start text-xs font-medium ring-su-accent outline-none transition-shadow duration-(--su-dur-fast) focus-visible:ring-2 aria-pressed:ring-2"
            >
              {p}
            </button>
          </li>
        ))}
      </ul>
      <SelectionBar
        className="absolute bottom-4"
        count={picked.length}
        noun={(n) => (n === 1 ? "photo" : "photos")}
        onClear={() => setPicked([])}
      >
        <SelectionAction>Share</SelectionAction>
        <SelectionAction onClick={() => setPicked([])}>Delete</SelectionAction>
      </SelectionBar>
    </div>
  );
}
