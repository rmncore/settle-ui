"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { ProductTour } from "@/components/product-tour";

const STEPS = [
  { target: "#tour-search", title: "Search everything", body: "Files, people and messages, from one box. Press / anywhere." },
  { target: "#tour-new", title: "Start something new", body: "Docs, boards and sheets all begin here." },
  { target: "#tour-share", title: "Share in one click", body: "Invite teammates or copy a view-only link." },
];

export function ProductTourDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-8">
      <div className="flex w-full items-center gap-2 rounded-full border border-su-border bg-su-surface p-1.5 shadow-su-sm">
        <div id="tour-search" className="flex h-9 flex-1 items-center rounded-full bg-su-border/60 px-4 text-sm text-su-muted">
          Search
        </div>
        <span id="tour-new">
          <Button size="sm" variant="secondary">
            New
          </Button>
        </span>
        <span id="tour-share">
          <Button size="sm">Share</Button>
        </span>
      </div>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        Take the tour
      </Button>
      <ProductTour steps={STEPS} open={open} onOpenChange={setOpen} />
    </div>
  );
}
