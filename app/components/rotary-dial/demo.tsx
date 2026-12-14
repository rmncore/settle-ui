"use client";

import { useState } from "react";
import { RotaryDial } from "@/components/rotary-dial";

const fmt = (v: number) => `${v.toFixed(1)}°`;

export function RotaryDialDemo({ compact = false }: { compact?: boolean }) {
  const [temp, setTemp] = useState(21);
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <RotaryDial aria-label="Living room temperature" min={16} max={28} step={0.5} value={temp} onValueChange={setTemp} format={fmt} />
      {!compact && (
        <p className="text-sm text-su-muted">
          Living room · {temp > 22 ? "Heating" : temp < 19 ? "Cooling" : "Holding"} to {fmt(temp)}
        </p>
      )}
    </div>
  );
}
