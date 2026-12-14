"use client";

import { useRef } from "react";
import { Button } from "@/components/button";
import { FloatingNavbar } from "@/components/floating-navbar";

const LINKS = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Customers", href: "#customers" },
  { label: "Changelog", href: "#changelog" },
];

export function FloatingNavbarDemo() {
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={scroller}
      data-navbar-scroller=""
      className="relative h-[28rem] w-full max-w-3xl overflow-y-auto rounded-su-xl border border-su-border bg-su-bg"
    >
      <FloatingNavbar brand="Northwind" links={LINKS} container={scroller} action={<Button size="sm">Start free</Button>} />
      <div className="mx-auto max-w-md space-y-5 px-6 pt-16 pb-40 text-sm leading-relaxed text-su-muted">
        <h2 className="text-2xl font-semibold tracking-tight text-su-fg">Inventory that keeps up with you.</h2>
        {Array.from({ length: 8 }, (_, i) => (
          <p key={i}>
            Northwind counts every unit across warehouses, storefronts and returns in real time, so the number on the
            shelf matches the number on the screen. Scroll down to tuck the bar away; scroll up to bring it back.
          </p>
        ))}
      </div>
    </div>
  );
}
