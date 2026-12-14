"use client";

import { useId, useState } from "react";
import { MenuToggle } from "@/components/menu-toggle";

const LINKS = ["Store", "Mac", "iPad", "Support"];

export function MenuToggleDemo() {
  const [open, setOpen] = useState(false);
  const navId = useId();
  return (
    <div className="flex w-64 flex-col gap-2 self-start pt-6">
      <div className="flex items-center justify-between rounded-full border border-su-border bg-su-surface ps-4 shadow-su-sm">
        <span className="text-sm font-semibold">Northwind</span>
        <MenuToggle open={open} onOpenChange={setOpen} aria-controls={navId} />
      </div>
      <nav id={navId} aria-label="Main" hidden={!open} className="rounded-su-lg border border-su-border bg-su-surface p-2 shadow-su-md">
        <ul>
          {LINKS.map((l) => (
            <li key={l}>
              <a href="#" className="flex min-h-11 items-center rounded-su-sm px-3 text-sm hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent">
                {l}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
