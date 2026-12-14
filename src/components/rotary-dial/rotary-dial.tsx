"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import {
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dial, gesture, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface RotaryDialProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange" | "role" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Current value (controlled). */
  value?: number;
  /** Initial value when uncontrolled. */
  defaultValue?: number;
  /** Called when the dial settles on a new value. */
  onValueChange?: (value: number) => void;
  /** Default 0. */
  min?: number;
  /** Default 100. */
  max?: number;
  /** Snap increment. Default 1. */
  step?: number;
  /** Formats the readout and `aria-valuetext`. */
  format?: (value: number) => string;
  /** Accessible name (or use `aria-labelledby`). */
  "aria-label"?: string;
  /** Prevents interaction. */
  disabled?: boolean;
}

const HALF = dial.sweep / 2;
const SIZE = 176;
const R = 76;
const C = SIZE / 2;
const MIN_SAMPLE_SPAN = 10;

const point = (deg: number, r = R) => {
  const a = (deg * Math.PI) / 180;
  return [(C + r * Math.sin(a)).toFixed(5), (C - r * Math.cos(a)).toFixed(5)] as const;
};
const [ax, ay] = point(-HALF);
const [bx, by] = point(HALF);
const ARC = `M ${ax} ${ay} A ${R} ${R} 0 1 1 ${bx} ${by}`;

/** Pointer angle in degrees, 0 at 12 o'clock, clockwise positive. */
const pointerAngle = (x: number, y: number, cx: number, cy: number) => (Math.atan2(x - cx, cy - y) * 180) / Math.PI;

/**
 * A rotary control you turn like hardware: it follows your hand around its
 * centre, keeps spinning a little when flicked (angular momentum), then
 * settles on the nearest step with a soft spring. Past either end it resists.
 */
export function RotaryDial({
  value: valueProp,
  defaultValue = 50,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  format = String,
  disabled,
  className,
  ...rest
}: RotaryDialProps) {
  const [value, setValue] = useControllableState({ value: valueProp, defaultValue, onChange: onValueChange });
  const { reduced } = useMotionPreference();
  const toAngle = (v: number) => -HALF + ((v - min) / (max - min)) * dial.sweep;
  const toValue = (deg: number) => {
    const clamped = Math.min(HALF, Math.max(-HALF, deg));
    const raw = min + ((clamped + HALF) / dial.sweep) * (max - min);
    return Math.min(max, Math.max(min, Math.round(raw / step) * step));
  };

  const angle = useMotionValue(toAngle(value));
  const shown = useTransform(angle, (a) => format(toValue(a)));
  const fill = useTransform(angle, (a) => Math.min(1, Math.max(0, (a + HALF) / dial.sweep)));
  const drag = useRef<{ cx: number; cy: number; last: number; acc: number; start: number; samples: { t: number; a: number }[] } | null>(null);
  const settling = useRef(false);

  // Follow outside changes (controlled value, keyboard) unless the hand is on it.
  useEffect(() => {
    if (drag.current || settling.current) return;
    const controls = animate(angle, toAngle(value), reduced ? { duration: 0 } : spring.snappy);
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- toAngle depends only on min/max
  }, [value, min, max, reduced, angle]);

  const settle = (deg: number) => {
    const next = toValue(deg);
    settling.current = true;
    animate(angle, toAngle(next), {
      ...(reduced ? { duration: 0 } : spring.soft),
      onComplete: () => {
        settling.current = false;
      },
    });
    setValue(next);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0 || !event.isPrimary) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { cx, cy, last: pointerAngle(event.clientX, event.clientY, cx, cy), acc: 0, start: angle.get(), samples: [] };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const now = pointerAngle(event.clientX, event.clientY, d.cx, d.cy);
    let delta = now - d.last;
    if (delta > 180) delta -= 360; // unwrap across 6 o'clock
    if (delta < -180) delta += 360;
    d.last = now;
    d.acc += delta;
    const raw = d.start + d.acc;
    angle.set(raw > HALF ? HALF + (raw - HALF) * gesture.rubberBand : raw < -HALF ? -HALF + (raw + HALF) * gesture.rubberBand : raw);
    d.samples.push({ t: event.timeStamp, a: d.acc });
    while (d.samples.length > 2 && event.timeStamp - d.samples[0]!.t > gesture.velocityWindow) d.samples.shift();
  };

  const onPointerEnd = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1];
    const span = first && last ? last.t - first.t : 0;
    const velocity = span >= MIN_SAMPLE_SPAN ? ((last!.a - first!.a) / span) * 1000 : 0; // deg/s
    settle(angle.get() + (reduced ? 0 : velocity * gesture.momentum));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const big = step * 10;
    const next: Record<string, number> = {
      ArrowUp: value + step,
      ArrowRight: value + step,
      ArrowDown: value - step,
      ArrowLeft: value - step,
      PageUp: value + big,
      PageDown: value - big,
      Home: min,
      End: max,
    };
    const to = next[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setValue(Math.min(max, Math.max(min, to)));
  };

  const ticks = Array.from({ length: 28 }, (_, i) => -HALF + (i / 27) * dial.sweep);

  return (
    <div
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={format(value)}
      aria-disabled={disabled || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
      className={cn(
        "relative grid size-44 shrink-0 cursor-grab touch-none place-items-center rounded-full outline-none select-none active:cursor-grabbing",
        "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-bg",
        disabled && "cursor-not-allowed opacity-40",
        className,
      )}
      {...rest}
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden className="absolute inset-0 size-full overflow-visible">
        {ticks.map((t) => {
          const [x1, y1] = point(t, R + 8);
          const [x2, y2] = point(t, R + 12);
          return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--su-border)" strokeWidth="1.5" strokeLinecap="round" />;
        })}
        <path d={ARC} fill="none" stroke="var(--su-border)" strokeWidth="3" strokeLinecap="round" />
        <motion.path d={ARC} fill="none" stroke="var(--su-accent)" strokeWidth="3" strokeLinecap="round" style={{ pathLength: fill }} />
      </svg>
      {/* The knob: a raised disc whose notch shows where it's pointing. */}
      <motion.div
        aria-hidden
        data-dial-knob=""
        className="absolute size-30 rounded-full border border-su-border bg-su-surface shadow-su-md"
        style={{ rotate: angle }}
      >
        <span className="absolute top-2.5 left-1/2 h-4 w-1 -translate-x-1/2 rounded-full bg-su-fg" />
      </motion.div>
      <motion.span aria-hidden className="relative text-2xl font-semibold tabular-nums tracking-tight">
        {shown}
      </motion.span>
    </div>
  );
}

