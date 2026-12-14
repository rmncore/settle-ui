"use client";

import { useRef } from "react";
import { ScrollProgressNav } from "@/components/scroll-progress-nav";

const SECTIONS = [
  { id: "spn-design", title: "Design" },
  { id: "spn-display", title: "Display" },
  { id: "spn-performance", title: "Performance" },
  { id: "spn-battery", title: "Battery" },
];

export function ScrollProgressNavDemo() {
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <div className="relative h-[28rem] w-full max-w-xl overflow-hidden rounded-su-xl border border-su-border bg-su-bg">
      <div ref={scroller} data-progress-scroller="" className="h-full overflow-y-auto px-8 pt-10 pb-40">
        {SECTIONS.map((s) => (
          <section key={s.id} id={s.id} className="min-h-80 py-6">
            <h2 className="text-2xl font-semibold tracking-tight">{s.title}</h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-su-muted">
              A thinner aluminium body, a brighter display and an all-day battery, each refined to make the next hour
              of work feel lighter than the last.
            </p>
          </section>
        ))}
      </div>
      <ScrollProgressNav sections={SECTIONS} container={scroller} className="absolute" />
    </div>
  );
}
