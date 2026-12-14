"use client";

import { useState } from "react";
import { ExpandingSearch } from "@/components/expanding-search";

export function ExpandingSearchDemo() {
  const [last, setLast] = useState("");
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex items-center gap-3 rounded-full border border-su-border bg-su-surface py-1 ps-5 pe-1 shadow-su-sm">
        <span className="text-sm font-semibold">Northwind Help</span>
        <ExpandingSearch label="Search help" onSearch={setLast} width={240} />
      </div>
      <p className="ps-5 text-sm text-su-muted" aria-live="polite">
        {last ? `Searching for “${last}”` : "Try “refund”."}
      </p>
    </div>
  );
}
