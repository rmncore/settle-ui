"use client";

import { useState } from "react";
import { RecoveryLedger, type LedgerEntry } from "@/components/recovery-ledger";

const ENTRIES: LedgerEntry[] = [
  { id: "forecast", name: "Q3 revenue forecast.xlsx", kind: "Spreadsheet", deletedBy: "Maya Chen", deletedAt: "2 days ago", daysLeft: 28 },
  { id: "brand", name: "Brand refresh 2026", kind: "Folder · 46 files", deletedBy: "you", deletedAt: "12 days ago", daysLeft: 18 },
  { id: "onboarding", name: "Onboarding flow v1.fig", kind: "Design file", deletedBy: "Jonas Weber", deletedAt: "4 weeks ago", daysLeft: 2 },
  { id: "notes", name: "Interview notes – Lisbon.docx", kind: "Document", deletedBy: "you", deletedAt: "29 days ago", daysLeft: 1 },
];

export function RecoveryLedgerDemo({ compact = false }: { compact?: boolean }) {
  const [entries, setEntries] = useState(ENTRIES);
  const drop = (id: string) => setEntries((e) => e.filter((x) => x.id !== id));
  return (
    <div className="flex w-[min(32rem,calc(100vw-3rem))] flex-col items-center gap-6">
      <RecoveryLedger
        entries={compact ? entries.slice(0, 3) : entries}
        onRestore={drop}
        onPurge={drop}
        onRestoreAll={() => setEntries([])}
      />
      {!compact && (
        <button
          type="button"
          disabled={entries.length === ENTRIES.length}
          onClick={() => setEntries(ENTRIES)}
          className="min-h-11 cursor-pointer rounded-full px-4 text-sm font-medium text-su-accent outline-none hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent disabled:cursor-default disabled:opacity-0"
        >
          Reset demo
        </button>
      )}
    </div>
  );
}
