"use client";

import { motion } from "motion/react";
import { useId, useLayoutEffect, useMemo, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, opacity, spring, stagger } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";
import { RollingNumber } from "../rolling-number";
import { SegmentedControl } from "../segmented-control";

export interface TrafficSource {
  id: string;
  label: string;
}

export interface TrafficRange {
  value: string;
  label: string;
  /** Shown under the title while this range is selected, e.g. a date span. */
  caption?: string;
  /** Visits per source id. Missing sources count as 0. */
  visits: Partial<Record<string, number>>;
}

export interface TrafficCardProps
  extends Omit<ComponentPropsWithoutRef<"section">, "title" | "defaultValue" | "onChange"> {
  /** Card title. */
  title: ReactNode;
  /** Sources, in the order they stack. Up to five read well with one accent. */
  sources: readonly TrafficSource[];
  /** Range options with their numbers. */
  ranges: readonly TrafficRange[];
  /** Selected range (controlled). */
  value?: string;
  /** Initially selected range (uncontrolled). Defaults to the first range. */
  defaultValue?: string;
  /** Called when the user picks a range. */
  onValueChange?: (value: string) => void;
  /** BCP 47 locale. Default "en-US". */
  locale?: string;
}

/** Accent strength per stack position: one accent, stepped down so neighbours stay distinct. */
const TINTS = [1, 0.7, 0.46, 0.28, 0.16] as const;
const tint = (i: number) => TINTS[Math.min(i, TINTS.length - 1)]!;

/** Where each source starts and how much of the whole it is, as fractions. */
export function shares(sources: readonly TrafficSource[], visits: Partial<Record<string, number>>) {
  const values = sources.map((s) => Math.max(0, visits[s.id] ?? 0));
  const total = values.reduce((a, b) => a + b, 0);
  let offset = 0;
  return {
    total,
    parts: values.map((v) => {
      const share = total === 0 ? 0 : v / total;
      const part = { value: v, share, offset };
      offset += share;
      return part;
    }),
  };
}

/**
 * Where visitors came from: one stacked bar and a list of sources. Changing
 * the range slides and stretches the segments (transform only) while every
 * number rolls; hovering a source brings it forward and quiets the rest.
 */
export function TrafficCard({
  title,
  sources,
  ranges,
  value: valueProp,
  defaultValue,
  onValueChange,
  locale = "en-US",
  className,
  ...rest
}: TrafficCardProps) {
  const [range, setRange] = useControllableState({
    value: valueProp,
    defaultValue: defaultValue ?? ranges[0]?.value ?? "",
    onChange: onValueChange,
  });
  const { reduced, canHover } = useMotionPreference();
  const titleId = useId();
  const [focus, setFocus] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const barRef = useRef<HTMLDivElement>(null);
  const [rtl, setRtl] = useState(false);
  useLayoutEffect(() => {
    if (barRef.current) setRtl(getComputedStyle(barRef.current).direction === "rtl");
  }, []);
  const sign = rtl ? -1 : 1;
  const current = ranges.find((r) => r.value === range) ?? ranges[0];
  const { total, parts } = useMemo(() => shares(sources, current?.visits ?? {}), [sources, current]);

  const morph = (i: number) => (reduced ? { duration: 0 } : { ...spring.layout, delay: i * stagger.tight });
  const dim = (id: string) => (focus === null || focus === id ? 1 : opacity.subdued);
  const hover = (id: string | null) => (canHover ? () => setFocus(id) : undefined);

  return (
    <section
      aria-labelledby={titleId}
      className={cn("w-full rounded-su-xl border border-su-border bg-su-surface p-6 shadow-su-sm", className)}
      {...rest}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 id={titleId} className="text-sm font-medium text-su-muted">
            {title}
          </h3>
          <RollingNumber
            value={total}
            locale={locale}
            className="mt-2 block text-[clamp(2rem,6vw,2.75rem)] leading-none font-semibold tracking-[-0.03em]"
          />
          <p className="mt-2 text-sm text-su-muted">{current?.caption ?? "Visits"}</p>
        </div>
        {ranges.length > 1 && (
          <SegmentedControl.Root
            aria-label="Range"
            className="shrink-0"
            value={range}
            onValueChange={(v) => {
              setRange(v);
              setAnnouncement(`Showing ${ranges.find((r) => r.value === v)?.label ?? v}`);
            }}
          >
            {ranges.map((r) => (
              <SegmentedControl.Item key={r.value} value={r.value} className="px-3 text-xs">
                {r.label}
              </SegmentedControl.Item>
            ))}
          </SegmentedControl.Root>
        )}
      </div>

      {/* Stacked bar. Each segment is a full-width layer moved and scaled from the start edge. */}
      <div
        ref={barRef}
        aria-hidden
        data-traffic-bar=""
        className="relative mt-6 h-3 overflow-hidden rounded-full bg-su-border"
        onPointerLeave={hover(null)}
      >
        {parts.map((p, i) => (
          <motion.div
            key={sources[i]!.id}
            data-traffic-segment={sources[i]!.id}
            className="absolute inset-0 origin-left rtl:origin-right"
            style={{ backgroundColor: `color-mix(in oklch, var(--su-accent) ${tint(i) * 100}%, transparent)` }}
            initial={false}
            animate={{ x: `${sign * p.offset * 100}%`, scaleX: p.share, opacity: dim(sources[i]!.id) }}
            transition={{ x: morph(i), scaleX: morph(i), opacity: { duration: dur.fast, ease: ease.standard } }}
            onPointerEnter={hover(sources[i]!.id)}
          />
        ))}
        {/* Hairline gaps between segments, moved with them. */}
        {parts.slice(1).map((p, i) => (
          <motion.div
            key={sources[i + 1]!.id}
            className="pointer-events-none absolute inset-0"
            initial={false}
            animate={{ x: `${sign * p.offset * 100}%`, opacity: p.share > 0 ? 1 : 0 }}
            transition={{ x: morph(i + 1), opacity: { duration: dur.fast } }}
          >
            <span className="absolute inset-y-0 -start-px w-0.5 bg-su-surface" />
          </motion.div>
        ))}
      </div>

      {total === 0 ? (
        <p className="mt-5 text-sm text-su-muted">No visits in this range.</p>
      ) : (
        <ul className="mt-5 flex flex-col" onPointerLeave={hover(null)}>
          {sources.map((s, i) => (
            <li
              key={s.id}
              data-traffic-row={s.id}
              onPointerEnter={hover(s.id)}
              className="flex min-h-11 items-center gap-3 border-t border-su-border text-sm first:border-t-0 transition-opacity duration-(--su-dur-fast) ease-su-standard"
              style={{ opacity: dim(s.id) === 1 ? 1 : opacity.recent }}
            >
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: `color-mix(in oklch, var(--su-accent) ${tint(i) * 100}%, transparent)` }}
              />
              <span className="min-w-0 flex-1 truncate">{s.label}</span>
              <RollingNumber value={parts[i]!.value} locale={locale} className="font-medium" />
              <RollingNumber
                value={parts[i]!.share}
                locale={locale}
                format={{ style: "percent", maximumFractionDigits: 0 }}
                className="w-11 text-end text-su-muted"
              />
            </li>
          ))}
        </ul>
      )}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </section>
  );
}
