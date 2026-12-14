"use client";

import { useState } from "react";
import { DragToConfirm } from "@/components/drag-to-confirm";

export function DragToConfirmDemo({ compact = false }: { compact?: boolean }) {
  const [paid, setPaid] = useState(0);
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      {!compact && (
        <div>
          <p className="text-sm text-su-muted">MacBook Air 13″ · Midnight · 16 GB</p>
          <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">$1,099.00</p>
        </div>
      )}
      <DragToConfirm label="Slide to pay $1,099" confirmedLabel="Paid" onConfirm={() => setPaid((n) => n + 1)} />
      {!compact && <p className="text-sm text-su-muted tabular-nums">{paid === 0 ? "Release early and it springs back." : `Payments confirmed: ${paid}`}</p>}
    </div>
  );
}
