"use client";

import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { cycle } from "@/lib/motion/tokens";

export interface LiveLineChartProps extends Omit<ComponentPropsWithoutRef<"div">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Produces the next value each tick. */
  next: () => number;
  /** Starting values (oldest first). Default: `points` copies of `min`. */
  initial?: number[];
  /** Points on screen. Default 40. */
  points?: number;
  /** Fixed value range, so the line never rescales under the reader. */
  min?: number;
  max?: number;
  /** Chart name. */
  title: string;
  /** Unit after the current value, e.g. "ms". */
  unit?: string;
  /** Seconds per tick. Default `cycle.liveTick`. */
  interval?: number;
}

const fmt = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });

/**
 * A line that streams in from the right at a steady, linear pace. The line
 * scrolls continuously (not in jumps) by drawing one point ahead off-screen.
 * It pauses offscreen, in hidden tabs and on request; under reduced motion it
 * starts paused.
 */
export function LiveLineChart({
  next,
  initial,
  points = 40,
  min = 0,
  max = 100,
  title,
  unit = "",
  interval = cycle.liveTick,
  className,
  ...rest
}: LiveLineChartProps) {
  const { reduced } = useMotionPreference();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.2, initial: true });
  const [values, setValues] = useState<number[]>(() => {
    const start = initial ?? [];
    return [...Array(Math.max(0, points + 1 - start.length)).fill(min), ...start].slice(-(points + 1));
  });
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [hidden, setHidden] = useState(false);
  const paused = userPaused ?? reduced;
  const running = !paused && visible && !hidden;
  const shift = useMotionValue(0);
  const transform = useTransform(shift, (v) => `translate(${v} 0)`);
  const nextRef = useRef(next);
  useEffect(() => {
    nextRef.current = next;
  }, [next]);

  useEffect(() => {
    const onVis = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // One slot is the gap between points; `points + 1` values span `points` slots, the last off-screen.
  const slot = 100 / (points - 1);

  useEffect(() => {
    if (!running) return;
    let controls = animate(shift, -slot, { duration: interval, ease: "linear" });
    const id = window.setInterval(() => {
      shift.jump(0);
      setValues((v) => [...v.slice(1), nextRef.current()]);
      controls = animate(shift, -slot, { duration: interval, ease: "linear" });
    }, interval * 1000);
    return () => {
      window.clearInterval(id);
      controls.stop();
    };
  }, [running, interval, slot, shift]);

  const y = (v: number) => 100 - ((Math.min(max, Math.max(min, v)) - min) / (max - min || 1)) * 100;
  const d = values.map((v, i) => `${i ? "L" : "M"}${i * slot},${y(v)}`).join(" ");
  // The newest visible point (the one at the right edge).
  const current = values[values.length - 2] ?? min;

  return (
    <div ref={ref} className={cn("w-full", className)} {...rest}>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <div>
          <p className="text-xs text-su-muted">{title}</p>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">
            {fmt.format(current)}
            <span className="ms-1 text-sm font-normal text-su-muted">{unit}</span>
          </p>
        </div>
        <button
          type="button"
          aria-label={`${paused ? "Resume" : "Pause"} live updates`}
          onClick={() => setUserPaused(!paused)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-sm text-su-muted outline-none hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
        >
          <span aria-hidden className={cn("size-1.5 rounded-full", running ? "bg-su-accent" : "bg-su-muted")} />
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
      <div className="relative h-40 overflow-hidden rounded-su-md border border-su-border">
        <svg role="img" aria-label={`${title}, now ${fmt.format(current)}${unit ? ` ${unit}` : ""}`} viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
          {[25, 50, 75].map((g) => (
            <line key={g} x1="0" x2="100" y1={g} y2={g} stroke="var(--su-border)" vectorEffect="non-scaling-stroke" />
          ))}
          <motion.g transform={transform}>
            <path data-live-line="" d={d} fill="none" stroke="var(--su-accent)" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </motion.g>
        </svg>
      </div>
    </div>
  );
}
