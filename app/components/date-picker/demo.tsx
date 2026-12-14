"use client";

import { DatePicker } from "@/components/date-picker";

export function DatePickerDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex min-h-[26rem] flex-col gap-6 self-start pt-4">
      <DatePicker label="Delivery date" defaultMonth="2026-12" min="2026-12-15" />
      {!compact && <DatePicker label="Studio booking" mode="range" defaultMonth="2026-12" />}
    </div>
  );
}
