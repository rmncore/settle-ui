"use client";

import { useState } from "react";
import { RippleButton } from "@/components/ripple-button";

export function RippleButtonDemo() {
  const [bag, setBag] = useState(0);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex gap-3">
        <RippleButton onClick={() => setBag((n) => n + 1)}>Add to bag</RippleButton>
        <RippleButton variant="secondary">Save for later</RippleButton>
      </div>
      <p className="text-sm text-su-muted tabular-nums" aria-live="polite">
        {bag === 0 ? "Your bag is empty." : `${bag} item${bag === 1 ? "" : "s"} in your bag`}
      </p>
    </div>
  );
}
