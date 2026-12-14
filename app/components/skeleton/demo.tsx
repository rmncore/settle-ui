"use client";

import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/skeleton";
import { cn } from "@/lib/cn";

/** Simulated fetch. */
const LOAD_MS = 1800;

const ORDERS = [
  ["MacBook Air 13″", "Shipped · arrives Thursday", "$1,099"],
  ["Magic Keyboard", "Delivered Monday", "$99"],
  ["USB-C Charge Cable", "Preparing to ship", "$19"],
] as const;

function Placeholder({ rows }: { rows: number }) {
  return (
    <ul className="flex flex-col gap-4">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="flex items-center gap-3">
          <Skeleton.Block className="size-10 rounded-su-md" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton.Block className="h-3.5 w-36" />
            <Skeleton.Block className="h-3 w-24" />
          </div>
          <Skeleton.Block className="h-3.5 w-12" />
        </li>
      ))}
    </ul>
  );
}

export function SkeletonDemo({ compact = false }: { compact?: boolean }) {
  const [loading, setLoading] = useState(true);
  const timer = useRef<number | undefined>(undefined);
  const rows = compact ? 2 : 3;

  const load = () => {
    setLoading(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLoading(false), LOAD_MS);
  };

  useEffect(() => {
    timer.current = window.setTimeout(() => setLoading(false), LOAD_MS);
    const t = timer;
    return () => window.clearTimeout(t.current);
  }, []);

  return (
    <div className={cn("w-full rounded-su-lg border border-su-border bg-su-surface p-5 shadow-su-sm", compact ? "max-w-xs" : "max-w-sm")}>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium">Recent orders</p>
        <button
          type="button"
          onClick={load}
          className="min-h-11 cursor-pointer rounded-full px-3 text-sm text-su-muted outline-none hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
        >
          Refresh
        </button>
      </div>
      <Skeleton.Reveal loading={loading} loadingLabel="Loading orders" fallback={<Placeholder rows={rows} />}>
        <ul className="flex flex-col gap-4">
          {ORDERS.slice(0, rows).map(([name, status, price]) => (
            <li key={name} className="flex items-center gap-3">
              <span aria-hidden className="size-10 rounded-su-md bg-su-border" />
              <div className="flex flex-1 flex-col">
                <span className="text-sm font-medium">{name}</span>
                <span className="text-xs text-su-muted">{status}</span>
              </div>
              <span className="text-sm tabular-nums">{price}</span>
            </li>
          ))}
        </ul>
      </Skeleton.Reveal>
    </div>
  );
}
