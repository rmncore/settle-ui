"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useRef, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { seriesColor, SrTable, useChartCursor } from "@/lib/chart";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, opacity, spring, stagger } from "@/lib/motion/tokens";

export interface DonutSlice {
  label: string;
  value: number;
}

export interface DonutChartProps extends Omit<ComponentPropsWithoutRef<"div">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  data: DonutSlice[];
  title: string;
  /** Centre text when nothing is active. Default: the total. */
  totalLabel?: string;
  format?: (v: number) => string;
  /** Diameter in px. Default 200. */
  size?: number;
}

const R = 40;
const STROKE = 14;
/** Gap between slices, as a fraction of the circle. */
const GAP = 0.006;
const C = 2 * Math.PI * R;
const grouped = new Intl.NumberFormat("en");

/**
 * A ring that draws itself around in order on first view. Point at (or
 * arrow to) a slice: it eases outward and the centre reads it out.
 */
export function DonutChart({ data, title, totalLabel = "Total", format = (v) => grouped.format(v), size = 200, className, ...rest }: DonutChartProps) {
  const { reduced, canHover } = useMotionPreference();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const { index, setIndex, bind } = useChartCursor(data.length);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const pct = (v: number) => `${Math.round((v / total) * 100)}%`;
  const step = Math.min(stagger.loose, stagger.cap / Math.max(1, data.length));

  const slices = data.map((d, i) => {
    const start = data.slice(0, i).reduce((s, x) => s + x.value, 0) / total;
    const frac = d.value / total;
    return { ...d, start, frac, mid: (start + frac / 2) * Math.PI * 2 - Math.PI / 2 };
  });
  const active = index !== null ? slices[index] : undefined;

  return (
    <div ref={ref} className={cn("flex flex-wrap items-center gap-8", className)} {...rest}>
      <div
        role="group"
        aria-roledescription="chart"
        aria-label={`${title}. Use arrow keys to read slices.`}
        className="relative shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-bg"
        style={{ width: size, height: size }}
        {...bind}
      >
        <svg viewBox="0 0 100 100" aria-hidden className="size-full -rotate-90 overflow-visible">
          <circle cx="50" cy="50" r={R} fill="none" stroke="var(--su-border)" strokeWidth={STROKE} />
          {slices.map((s, i) => {
            const on = index === i;
            const len = Math.max(0, s.frac - GAP);
            return (
              <motion.g
                key={s.label}
                initial={false}
                // Rotation of the group is -90°, so outward is along the slice's own angle + 90°.
                animate={{
                  x: on && !reduced ? Math.cos(s.mid + Math.PI / 2) * distance.nudge : 0,
                  y: on && !reduced ? Math.sin(s.mid + Math.PI / 2) * -distance.nudge : 0,
                  opacity: index === null || on ? 1 : opacity.subdued,
                }}
                transition={{ ...spring.snappy, opacity: { duration: dur.fast } }}
              >
                <motion.circle
                  data-slice=""
                  cx="50"
                  cy="50"
                  r={R}
                  fill="none"
                  stroke={seriesColor(i)}
                  strokeWidth={STROKE}
                  strokeDashoffset={-s.start * C}
                  initial={false}
                  animate={{ strokeDasharray: `${(reduced || seen ? len : 0) * C} ${C}` }}
                  transition={reduced ? { duration: 0 } : { duration: dur.slow, ease: ease.out, delay: seen ? i * step : 0 }}
                  onPointerEnter={(e) => canHover && e.pointerType === "mouse" && setIndex(i)}
                />
              </motion.g>
            );
          })}
        </svg>
        <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={active?.label ?? "_total"}
              initial={{ opacity: 0, filter: reduced ? "none" : `blur(${distance.crossfadeBlur}px)` }}
              animate={{ opacity: 1, filter: "blur(0px)", transition: { duration: dur.fast, ease: ease.out } }}
              exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
            >
              <div className="text-xl font-semibold tracking-tight tabular-nums">{active ? pct(active.value) : format(total)}</div>
              <div className="text-xs text-su-muted">{active ? active.label : totalLabel}</div>
            </motion.div>
          </AnimatePresence>
        </div>
        <div aria-live="polite" className="sr-only">
          {active ? `${active.label}: ${format(active.value)}, ${pct(active.value)}` : ""}
        </div>
      </div>
      <ul aria-hidden className="space-y-2 text-sm">
        {slices.map((s, i) => (
          <li
            key={s.label}
            className={cn("flex items-center gap-2.5 transition-opacity duration-(--su-dur-fast)", index !== null && index !== i && "opacity-50")}
            onPointerEnter={(e) => canHover && e.pointerType === "mouse" && setIndex(i)}
            onPointerLeave={() => setIndex(null)}
          >
            <span className="size-2.5 rounded-full" style={{ background: seriesColor(i) }} />
            <span className="min-w-24">{s.label}</span>
            <span className="text-su-muted tabular-nums">{pct(s.value)}</span>
          </li>
        ))}
      </ul>
      <SrTable caption={title} columns={["Slice", "Value", "Share"]} rows={slices.map((s) => [s.label, format(s.value), pct(s.value)])} />
    </div>
  );
}
