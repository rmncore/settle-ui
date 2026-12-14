"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { formatCompact, niceMax, SrTable, ticks, useChartCursor } from "@/lib/chart";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, opacity, stagger } from "@/lib/motion/tokens";

export interface BarDatum {
  label: string;
  value: number;
}

export interface BarChartProps extends Omit<ComponentPropsWithoutRef<"div">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  data: BarDatum[];
  /** Chart name, used as its label and table caption. */
  title: string;
  /** Formats values in the readout and table. Default: grouped integer. */
  format?: (v: number) => string;
  /** Plot height in px. Default 220. */
  height?: number;
}

const grouped = new Intl.NumberFormat("en");

/**
 * Columns that rise from the baseline the first time they scroll into view,
 * one after another. Point at (or arrow to) a column to read it; the rest
 * step back.
 */
export function BarChart({ data, title, format = (v) => grouped.format(v), height = 220, className, ...rest }: BarChartProps) {
  const { reduced } = useMotionPreference();
  const ref = useRef<HTMLDivElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const { index, bind, fromPointer } = useChartCursor(data.length);
  // Cap the cascade so the last column starts within the stagger cap.
  const step = Math.min(stagger.base, stagger.cap / Math.max(1, data.length));
  const active = index !== null ? data[index] : undefined;

  return (
    <div ref={ref} className={cn("w-full", className)} {...rest}>
      <div
        role="group"
        aria-roledescription="chart"
        aria-label={`${title}. Use arrow keys to read values.`}
        className="relative rounded-su-md outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-bg"
        {...bind}
        onPointerMove={(e) => e.pointerType === "mouse" && fromPointer(e, plotRef.current)}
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
            <div aria-hidden className="absolute inset-0 flex items-end gap-[6%] px-[3%]">
              {data.map((d, i) => {
                const on = index === i;
                return (
                  <div key={d.label} className="relative flex h-full flex-1 items-end">
                    <motion.div
                      data-bar=""
                      className="w-full rounded-t-su-sm bg-su-fg"
                      style={{ height: `${(d.value / max) * 100}%`, originY: 1 }}
                      initial={false}
                      animate={{
                        scaleY: reduced || seen ? 1 : 0,
                        opacity: index === null || on ? 1 : opacity.subdued,
                      }}
                      transition={{
                        // Reduced motion can resolve after hydration: land on the finished state instantly.
                        scaleY: reduced ? { duration: 0 } : { duration: dur.slow, ease: ease.out, delay: seen ? i * step : 0 },
                        opacity: { duration: dur.fast, ease: ease.standard },
                      }}
                    />
                    {on && (
                      <motion.span
                        className="absolute inset-x-0 -translate-y-6 text-center text-xs font-medium tabular-nums"
                        style={{ bottom: `${(d.value / max) * 100}%` }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: dur.fast }}
                      >
                        {format(d.value)}
                      </motion.span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div aria-hidden className="mt-2 flex gap-[6%] ps-11 pe-[3%] text-[11px] text-su-muted">
          {data.map((d, i) => (
            <span key={d.label} className={cn("flex-1 truncate text-center", index === i && "text-su-fg")}>
              {d.label}
            </span>
          ))}
        </div>
        <div aria-live="polite" className="sr-only">
          {active ? `${active.label}: ${format(active.value)}` : ""}
        </div>
      </div>
      <SrTable caption={title} columns={["Label", "Value"]} rows={data.map((d) => [d.label, format(d.value)])} />
    </div>
  );
}
