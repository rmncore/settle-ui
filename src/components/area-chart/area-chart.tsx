"use client";

import { motion, useInView, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { formatCompact, niceMax, SrTable, ticks, useChartCursor } from "@/lib/chart";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, follow, spring } from "@/lib/motion/tokens";

export interface AreaPoint {
  label: string;
  value: number;
}

export interface AreaChartProps extends Omit<ComponentPropsWithoutRef<"div">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  data: AreaPoint[];
  title: string;
  format?: (v: number) => string;
  /** Plot height in px. Default 220. */
  height?: number;
}

const grouped = new Intl.NumberFormat("en");
/** Top headroom so the peak never touches the frame (viewBox units). */
const HEAD = 6;

const toPath = (values: number[], max: number) =>
  values.map((v, i) => `${i ? "L" : "M"}${(i / Math.max(1, values.length - 1)) * 100},${100 - (v / max) * (100 - HEAD)}`).join(" ");

/**
 * A line with a soft fill. It sweeps in left to right on first view; a
 * crosshair glides to the nearest point under the pointer (or arrow keys);
 * new data with the same number of points morphs in place.
 */
export function AreaChart({ data, title, format = (v) => grouped.format(v), height = 220, className, ...rest }: AreaChartProps) {
  const { reduced } = useMotionPreference();
  const ref = useRef<HTMLDivElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const { index, setIndex, bind } = useChartCursor(data.length);
  const line = toPath(data.map((d) => d.value), max);
  const area = `${line} L100,100 L0,100 Z`;
  const n = Math.max(1, data.length - 1);

  // Crosshair position (0–100) and value height (0–100), springing between points.
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const sx = useSpring(tx, follow.snappy);
  const sy = useSpring(ty, follow.snappy);
  const left = useTransform(reduced ? tx : sx, (v) => `${v}%`);
  const top = useTransform(reduced ? ty : sy, (v) => `${v}%`);
  const active = index !== null ? data[index] : undefined;

  useEffect(() => {
    if (index === null || !data[index]) return;
    tx.set((index / n) * 100);
    ty.set(100 - (data[index].value / max) * (100 - HEAD));
  }, [index, data, max, n, tx, ty]);

  return (
    <div ref={ref} className={cn("w-full", className)} {...rest}>
      <div
        role="group"
        aria-roledescription="chart"
        aria-label={`${title}. Use arrow keys to read values.`}
        className="rounded-su-md outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-bg"
        {...bind}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || !plotRef.current) return;
          const r = plotRef.current.getBoundingClientRect();
          const t = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
          const i = Math.round(t * n);
          if (index === null) {
            // Jump on first contact instead of sliding in from the last spot.
            sx.jump((i / n) * 100);
            sy.jump(100 - ((data[i]?.value ?? 0) / max) * (100 - HEAD));
          }
          setIndex(i);
        }}
      >
        <div className="flex gap-3" style={{ height }}>
          <div aria-hidden className="flex w-8 flex-col-reverse justify-between text-end text-[11px] text-su-muted tabular-nums">
            {ticks(max).map((t) => (
              <span key={t} className="leading-none">
                {formatCompact(t)}
              </span>
            ))}
          </div>
          <div ref={plotRef} className="relative flex-1">
            <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
              {ticks(max).map((t) => (
                <div key={t} className="h-px bg-su-border" />
              ))}
            </div>
            <motion.div
              aria-hidden
              className="absolute inset-0"
              initial={false}
              animate={{ clipPath: reduced || seen ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
              transition={{ duration: dur.scene, ease: ease.inOut }}
            >
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full overflow-visible">
                <motion.path data-area="" initial={false} animate={{ d: area }} transition={reduced ? { duration: 0 } : spring.layout} fill="var(--su-accent)" fillOpacity={0.12} />
                <motion.path
                  data-line=""
                  initial={false}
                  animate={{ d: line }}
                  transition={reduced ? { duration: 0 } : spring.layout}
                  fill="none"
                  stroke="var(--su-accent)"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </motion.div>
            {active && (
              // Full-size layers translated by a percentage of their own size: transform only, no `left`/`top`.
              <motion.div aria-hidden data-crosshair="" className="pointer-events-none absolute inset-0" style={{ x: left }}>
                <div className="absolute inset-y-0 left-0 w-px bg-su-fg/30" />
                <motion.div className="absolute inset-0" style={{ y: top }}>
                  <div className="absolute top-0 left-0 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-su-bg bg-su-accent" />
                </motion.div>
                <div className="absolute -top-2 left-0 -translate-x-1/2 -translate-y-full rounded-su-sm bg-su-fg px-2 py-1 text-[11px] whitespace-nowrap text-su-bg tabular-nums">
                  {active.label} · {format(active.value)}
                </div>
              </motion.div>
            )}
          </div>
        </div>
        <div aria-hidden className="mt-2 flex justify-between ps-11 text-[11px] text-su-muted">
          <span>{data[0]?.label}</span>
          <span>{data[Math.floor(n / 2)]?.label}</span>
          <span>{data[data.length - 1]?.label}</span>
        </div>
        <div aria-live="polite" className="sr-only">
          {active ? `${active.label}: ${format(active.value)}` : ""}
        </div>
      </div>
      <SrTable caption={title} columns={["Label", "Value"]} rows={data.map((d) => [d.label, format(d.value)])} />
    </div>
  );
}
