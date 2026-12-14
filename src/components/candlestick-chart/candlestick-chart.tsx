"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { SrTable, useChartCursor } from "@/lib/chart";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease } from "@/lib/motion/tokens";

export interface Candle {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface CandlestickChartProps extends Omit<ComponentPropsWithoutRef<"div">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  data: Candle[];
  title: string;
  format?: (v: number) => string;
  /** Plot height in px. Default 240. */
  height?: number;
}

const money = new Intl.NumberFormat("en", { style: "currency", currency: "USD" });
/** Body width as a share of each candle's slot. */
const BODY = 0.6;

/**
 * Open, high, low and close per period, hand-drawn in SVG. Rising candles
 * are hollow and falling ones solid, so direction never depends on colour.
 * The series sweeps in on first view; point or arrow to read a period.
 */
export function CandlestickChart({ data, title, format = (v) => money.format(v), height = 240, className, ...rest }: CandlestickChartProps) {
  const { reduced } = useMotionPreference();
  const ref = useRef<HTMLDivElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const { index, bind, fromPointer } = useChartCursor(data.length);
  const lo = Math.min(...data.map((c) => c.low));
  const hi = Math.max(...data.map((c) => c.high));
  const pad = (hi - lo) * 0.08 || 1;
  const y = (v: number) => 100 - ((v - (lo - pad)) / (hi - lo + pad * 2)) * 100;
  const slot = 100 / Math.max(1, data.length);
  const active = index !== null ? data[index] : undefined;
  const dir = (c: Candle) => (c.close >= c.open ? "up" : "down");

  return (
    <div ref={ref} className={cn("w-full", className)} {...rest}>
      <div className="mb-3 flex min-h-10 flex-wrap items-baseline gap-x-4 gap-y-1 text-xs text-su-muted tabular-nums" aria-hidden>
        {active ? (
          <>
            <span className="font-medium text-su-fg">{active.label}</span>
            <span>O {format(active.open)}</span>
            <span>H {format(active.high)}</span>
            <span>L {format(active.low)}</span>
            <span>C {format(active.close)}</span>
          </>
        ) : (
          <span>
            {data[0]?.label} – {data[data.length - 1]?.label} · range {format(lo)} – {format(hi)}
          </span>
        )}
      </div>
      <div
        role="group"
        aria-roledescription="chart"
        aria-label={`${title}. Use arrow keys to read periods.`}
        className="rounded-su-md outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-bg"
        {...bind}
        onPointerMove={(e) => e.pointerType === "mouse" && fromPointer(e, plotRef.current)}
      >
        <div ref={plotRef} className="relative" style={{ height }}>
          <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2, 3].map((g) => (
              <div key={g} className="h-px bg-su-border" />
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
              {index !== null && <rect x={index * slot} y={0} width={slot} height={100} fill="var(--su-border)" opacity={0.6} />}
              {data.map((c, i) => {
                const cx = i * slot + slot / 2;
                const top = y(Math.max(c.open, c.close));
                const bottom = y(Math.min(c.open, c.close));
                const up = dir(c) === "up";
                return (
                  <g key={c.label} data-candle={dir(c)}>
                    <line x1={cx} x2={cx} y1={y(c.high)} y2={y(c.low)} stroke="var(--su-fg)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                    <rect
                      x={cx - (slot * BODY) / 2}
                      y={top}
                      width={slot * BODY}
                      height={Math.max(0.6, bottom - top)}
                      fill={up ? "var(--su-bg)" : "var(--su-fg)"}
                      stroke="var(--su-fg)"
                      strokeWidth={1}
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                );
              })}
            </svg>
          </motion.div>
        </div>
        <div aria-hidden className="mt-2 flex justify-between text-[11px] text-su-muted">
          <span>{data[0]?.label}</span>
          <span>{data[data.length - 1]?.label}</span>
        </div>
        <div aria-live="polite" className="sr-only">
          {active
            ? `${active.label}: ${dir(active) === "up" ? "up" : "down"}, open ${format(active.open)}, high ${format(active.high)}, low ${format(active.low)}, close ${format(active.close)}`
            : ""}
        </div>
      </div>
      <SrTable
        caption={title}
        columns={["Period", "Open", "High", "Low", "Close"]}
        rows={data.map((c) => [c.label, format(c.open), format(c.high), format(c.low), format(c.close)])}
      />
    </div>
  );
}
