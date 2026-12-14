"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useMemo, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, spring, stagger } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";
import { RollingNumber } from "../rolling-number";
import { SegmentedControl } from "../segmented-control";

export interface MetricPoint {
  value: number;
  /** Change vs the previous period as a fraction, e.g. 0.12 for +12%. */
  delta: number;
  /** Values over the period, oldest first. Resampled for drawing. */
  series: readonly number[];
}

export interface Metric {
  id: string;
  label: string;
  /** Formatting for the value. */
  format?: Intl.NumberFormatOptions;
  /** A decrease is good for this metric (e.g. review time). */
  invertDelta?: boolean;
  /** Data per range value. */
  data: Partial<Record<string, MetricPoint>>;
}

export interface MetricsOverviewProps
  extends Omit<ComponentPropsWithoutRef<"section">, "title" | "defaultValue" | "onChange"> {
  /** Card title. */
  title: ReactNode;
  /** Range options. `caption` (e.g. a date span) shows under the title. */
  ranges: readonly { value: string; label: string; caption?: string }[];
  /** Metrics to show as tiles. */
  metrics: readonly Metric[];
  /** Selected range (controlled). */
  value?: string;
  /** Initially selected range (uncontrolled). Defaults to the first range. */
  defaultValue?: string;
  /** Called when the user picks a range. */
  onValueChange?: (value: string) => void;
  /** Locale for numbers. */
  locale?: string;
}

/** Points per sparkline. Fixed so every morph is point-for-point. */
const POINTS = 16;
const SPARK_W = 120;
const SPARK_H = 32;

/** Resample a series to `n` points by linear interpolation. */
export function resample(series: readonly number[], n = POINTS): number[] {
  if (series.length === 0) return Array.from({ length: n }, () => 0);
  if (series.length === 1) return Array.from({ length: n }, () => series[0]!);
  return Array.from({ length: n }, (_, i) => {
    const t = (i / (n - 1)) * (series.length - 1);
    const lo = Math.floor(t);
    const hi = Math.min(series.length - 1, lo + 1);
    return series[lo]! + (series[hi]! - series[lo]!) * (t - lo);
  });
}

/** Line and area paths for a sparkline, always with the same commands. */
export function sparkPaths(series: readonly number[]) {
  const pts = resample(series);
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = max - min;
  const coords = pts.map((v, i) => {
    const x = (i / (POINTS - 1)) * SPARK_W;
    const y = span === 0 ? SPARK_H / 2 : SPARK_H - 2 - ((v - min) / span) * (SPARK_H - 4);
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  });
  const line = `M ${coords.join(" L ")}`;
  const area = `${line} L ${SPARK_W} ${SPARK_H} L 0 ${SPARK_H} Z`;
  return { line, area };
}

/** Analytics overview: a range switch and stat tiles that roll and reshape together. */
export function MetricsOverview({
  title,
  ranges,
  metrics,
  value: valueProp,
  defaultValue,
  onValueChange,
  locale = "en-US",
  className,
  ...rest
}: MetricsOverviewProps) {
  const [range, setRange] = useControllableState({
    value: valueProp,
    defaultValue: defaultValue ?? ranges[0]?.value ?? "",
    onChange: onValueChange,
  });
  const { reduced } = useMotionPreference();
  const titleId = useId();
  const [announcement, setAnnouncement] = useState("");
  const current = ranges.find((r) => r.value === range);
  const pct = useMemo(
    () => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }),
    [locale],
  );

  return (
    <section
      aria-labelledby={titleId}
      className={cn("w-full rounded-su-xl border border-su-border bg-su-surface p-6 shadow-su-sm", className)}
      {...rest}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 id={titleId} className="text-2xl font-semibold tracking-[-0.02em]">
            {title}
          </h3>
          {current?.caption && <p className="mt-1 text-sm text-su-muted">{current.caption}</p>}
        </div>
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
      </div>

      <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-3">
        {metrics.map((metric, i) => {
          const point = metric.data[range];
          const good = point ? (metric.invertDelta ? point.delta <= 0 : point.delta >= 0) : true;
          const paths = point ? sparkPaths(point.series) : null;
          const morph = reduced ? { duration: 0 } : { ...spring.layout, delay: i * stagger.tight };
          return (
            <div
              key={metric.id}
              role="group"
              aria-label={metric.label}
              data-metric={metric.id}
              className="rounded-su-lg border border-su-border bg-su-bg p-4"
            >
              <p className="text-xs font-medium text-su-muted">{metric.label}</p>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                {point ? (
                  <RollingNumber
                    value={point.value}
                    format={metric.format}
                    locale={locale}
                    className="text-2xl font-semibold tracking-tight"
                  />
                ) : (
                  <span className="text-2xl font-semibold text-su-muted">—</span>
                )}
                {point && (
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={`${range}-${metric.id}`}
                      data-trend={good ? "good" : "bad"}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: dur.fast, ease: ease.out } }}
                      exit={{ opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[11px] font-medium tabular-nums ring-1 ring-su-border",
                        good ? "text-su-fg" : "text-su-muted",
                      )}
                    >
                      <span aria-hidden>
                        {point.delta >= 0 ? "↑" : "↓"} {pct.format(Math.abs(point.delta))}
                      </span>
                      <span className="sr-only">
                        {point.delta >= 0 ? "up" : "down"} {pct.format(Math.abs(point.delta))} from the previous period
                      </span>
                    </motion.span>
                  </AnimatePresence>
                )}
              </div>
              {paths && (
                <svg
                  aria-hidden
                  viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
                  preserveAspectRatio="none"
                  className="mt-3 h-8 w-full overflow-visible"
                >
                  <motion.path
                    data-spark-area=""
                    initial={false}
                    animate={{ d: paths.area }}
                    transition={morph}
                    fill="var(--su-accent)"
                    fillOpacity={0.08}
                  />
                  <motion.path
                    data-spark-line=""
                    initial={false}
                    animate={{ d: paths.line }}
                    transition={morph}
                    fill="none"
                    stroke="var(--su-accent)"
                    strokeWidth={1.5}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}
            </div>
          );
        })}
      </div>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </section>
  );
}
