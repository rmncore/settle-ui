"use client";

import { useId, useState } from "react";
import { Sheet } from "@/components/sheet";
import { Switch } from "@/components/switch";

const FILTERS = [
  ["instock", "In stock near me"],
  ["delivery", "Free next-day delivery"],
  ["refurb", "Include certified refurbished"],
  ["engraving", "Engraving available"],
] as const;

function FilterRow({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex min-h-14 items-center justify-between gap-6">
      <label htmlFor={id} className="cursor-pointer text-sm">
        {label}
      </label>
      <Switch id={id} checked={on} onCheckedChange={onChange} />
    </div>
  );
}

const pill =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg";

export function SheetDemo() {
  const [on, setOn] = useState<Record<string, boolean>>({ instock: true });
  const count = Object.values(on).filter(Boolean).length;

  return (
    <div className="flex flex-col items-center gap-3">
      <Sheet.Root>
        <Sheet.Trigger className={`${pill} border border-su-border bg-su-surface text-su-fg shadow-su-sm`}>
          Filters{count > 0 && <span className="ms-2 tabular-nums text-su-muted">{count}</span>}
        </Sheet.Trigger>
        <Sheet.Content className="mx-auto max-w-lg">
          <div className="px-6 pt-2">
            <Sheet.Title>Filters</Sheet.Title>
            <Sheet.Description className="mt-1">Narrow down 128 products.</Sheet.Description>
          </div>
          <Sheet.Body className="mt-2 divide-y divide-su-border px-6">
            {FILTERS.map(([key, label]) => (
              <FilterRow key={key} label={label} on={!!on[key]} onChange={(v) => setOn((p) => ({ ...p, [key]: v }))} />
            ))}
          </Sheet.Body>
          <div className="flex gap-3 border-t border-su-border px-6 py-4">
            <button type="button" onClick={() => setOn({})} className={`${pill} flex-1 text-su-muted hover:text-su-fg`}>
              Clear all
            </button>
            <Sheet.Close className={`${pill} flex-1 bg-su-fg text-su-bg`}>Show results</Sheet.Close>
          </div>
        </Sheet.Content>
      </Sheet.Root>
      <p className="text-sm text-su-muted">Drag the sheet down to dismiss it.</p>
    </div>
  );
}
