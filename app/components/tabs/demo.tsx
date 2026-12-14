"use client";

import { Tabs } from "@/components/tabs";
import { cn } from "@/lib/cn";

const SPECS = [
  ["Chip", "M4 with 10-core CPU"],
  ["Display", "13.6″ Liquid Retina, 500 nits"],
  ["Battery", "Up to 18 hours video playback"],
  ["Weight", "1.24 kg"],
] as const;

export function TabsDemo({ compact = false }: { compact?: boolean }) {
  return (
    <Tabs.Root defaultValue="overview" className={cn("w-full", compact ? "max-w-xs" : "max-w-lg")}>
      <Tabs.List aria-label="MacBook Air">
        <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
        <Tabs.Trigger value="specs">Tech specs</Tabs.Trigger>
        <Tabs.Trigger value="reviews">Reviews</Tabs.Trigger>
        {!compact && <Tabs.Trigger value="compare">Compare</Tabs.Trigger>}
      </Tabs.List>

      <Tabs.Panel value="overview">
        <h3 className="text-xl font-semibold tracking-tight">Light. Bright. Built for all day.</h3>
        <p className="mt-2 text-sm leading-relaxed text-su-muted">
          A fanless design that stays silent under load, a display that holds up in sunlight, and a
          battery that outlasts your longest day.
        </p>
      </Tabs.Panel>

      <Tabs.Panel value="specs">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          {SPECS.slice(0, compact ? 3 : SPECS.length).map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-su-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </Tabs.Panel>

      <Tabs.Panel value="reviews">
        <p className="text-3xl font-semibold tabular-nums tracking-tight">4.8</p>
        <p className="mt-1 text-sm text-su-muted">Average of 2,318 ratings</p>
        <blockquote className="mt-3 text-sm leading-relaxed">
          “I forgot to charge it for three days and it was still at 40%.”
        </blockquote>
      </Tabs.Panel>

      <Tabs.Panel value="compare">
        <p className="text-sm leading-relaxed text-su-muted">
          Choose MacBook Air for portability and silence; MacBook Pro adds a fan, more ports and a
          brighter display for sustained work.
        </p>
      </Tabs.Panel>
    </Tabs.Root>
  );
}
