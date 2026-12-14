"use client";

import { useId } from "react";
import { Select } from "@/components/select";

const STORES = [
  { value: "union-square", label: "Union Square", hint: "Today" },
  { value: "stonestown", label: "Stonestown", hint: "Tomorrow" },
  { value: "corte-madera", label: "Corte Madera", hint: "Fri" },
  { value: "emeryville", label: "Emeryville", hint: "Unavailable", disabled: true },
  { value: "burlingame", label: "Burlingame", hint: "Sat" },
];

export function SelectDemo() {
  const labelId = useId();
  return (
    <div className="flex flex-col gap-2">
      <span id={labelId} className="text-sm font-medium">
        Pick up at
      </span>
      <Select aria-labelledby={labelId} options={STORES} defaultValue="union-square" className="w-72" />
    </div>
  );
}
