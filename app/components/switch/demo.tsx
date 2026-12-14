"use client";

import { useId, useState } from "react";
import { Switch } from "@/components/switch";
import { cn } from "@/lib/cn";

const ROWS = [
  { key: "wifi", label: "Wi-Fi", detail: "Home 5G", initial: true },
  { key: "bluetooth", label: "Bluetooth", detail: "AirPods Pro connected", initial: true },
  { key: "airdrop", label: "AirDrop", detail: "Contacts only", initial: false },
  { key: "lowpower", label: "Low Power Mode", detail: "Reduces background activity", initial: false },
] as const;

function Row({ label, detail, initial }: { label: string; detail: string; initial: boolean }) {
  const id = useId();
  const [on, setOn] = useState<boolean>(initial);
  return (
    <div className="flex min-h-14 items-center justify-between gap-6 px-4 py-2.5">
      <label htmlFor={id} className="min-w-0 cursor-pointer">
        <span className="block text-sm font-medium">{label}</span>
        <span className="block truncate text-xs text-su-muted">{on ? detail : "Off"}</span>
      </label>
      <Switch id={id} checked={on} onCheckedChange={setOn} />
    </div>
  );
}

export function SwitchDemo({ compact = false }: { compact?: boolean }) {
  const rows = compact ? ROWS.slice(0, 3) : ROWS;
  return (
    <div
      className={cn(
        "w-full divide-y divide-su-border overflow-hidden rounded-su-lg border border-su-border bg-su-surface shadow-su-sm",
        compact ? "max-w-xs" : "max-w-sm",
      )}
    >
      {rows.map((r) => (
        <Row key={r.key} label={r.label} detail={r.detail} initial={r.initial} />
      ))}
    </div>
  );
}
