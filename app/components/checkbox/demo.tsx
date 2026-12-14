"use client";

import { useId, useState } from "react";
import { Checkbox } from "@/components/checkbox";
import { cn } from "@/lib/cn";

const ADD_ONS = [
  { key: "care", label: "AppleCare+ for MacBook Air", price: 199 },
  { key: "adapter", label: "35W Dual USB-C Port Adapter", price: 59 },
  { key: "engraving", label: "Free engraving", price: 0 },
] as const;

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function CheckboxDemo({ compact = false }: { compact?: boolean }) {
  const allId = useId();
  const [picked, setPicked] = useState<Set<string>>(() => new Set(["adapter"]));
  const all = picked.size === ADD_ONS.length ? true : picked.size === 0 ? false : "indeterminate";
  const total = ADD_ONS.filter((a) => picked.has(a.key)).reduce((s, a) => s + a.price, 0);

  const toggle = (key: string, on: boolean) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (on) next.add(key);
      else next.delete(key);
      return next;
    });

  return (
    <fieldset className={cn("w-full", compact ? "max-w-xs" : "max-w-sm")}>
      <legend className="sr-only">Add-ons</legend>
      <div className="flex items-center gap-3 border-b border-su-border pb-3">
        <Checkbox
          id={allId}
          checked={all}
          onCheckedChange={(on) => setPicked(on ? new Set(ADD_ONS.map((a) => a.key)) : new Set())}
        />
        <label htmlFor={allId} className="cursor-pointer text-sm font-medium">
          Add everything
        </label>
      </div>
      <ul className="flex flex-col">
        {ADD_ONS.map((a) => (
          <li key={a.key}>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5 text-sm">
              <Checkbox checked={picked.has(a.key)} onCheckedChange={(on) => toggle(a.key, on)} />
              <span className="flex-1">{a.label}</span>
              <span className="tabular-nums text-su-muted">{a.price === 0 ? "Free" : fmt.format(a.price)}</span>
            </label>
          </li>
        ))}
      </ul>
      {!compact && (
        <p className="mt-3 flex justify-between border-t border-su-border pt-3 text-sm">
          <span className="text-su-muted">Add-ons</span>
          <span className="font-medium tabular-nums">{fmt.format(total)}</span>
        </p>
      )}
    </fieldset>
  );
}
