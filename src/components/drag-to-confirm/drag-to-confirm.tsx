"use client";

import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "motion/react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, gesture, spring } from "@/lib/motion/tokens";

export interface DragToConfirmProps extends Omit<ComponentPropsWithoutRef<"div">, "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Called once when the handle reaches the end. */
  onConfirm: () => void;
  /** Track label, e.g. "Slide to pay $1,099". Also the handle's accessible name. */
  label: string;
  /** Shown after confirming. Default "Confirmed". */
  confirmedLabel?: ReactNode;
  /** Milliseconds before resetting; `null` stays confirmed. Default 2000. */
  resetAfter?: number | null;
  /** Prevents interaction. */
  disabled?: boolean;
}

const HANDLE = 48;
const PAD = 4;
/** Fraction of the track one arrow-key press moves. */
const KEY_STEP = 0.1;
const MIN_SAMPLE_SPAN = 10;

/**
 * Slide the handle to the end to confirm a high-stakes action. Release short
 * of the end and it springs back; a confident fling toward the end counts.
 * Keyboard: it's a slider, and reaching the end confirms.
 */
export function DragToConfirm({
  onConfirm,
  label,
  confirmedLabel = "Confirmed",
  resetAfter = 2000,
  disabled,
  className,
  ...rest
}: DragToConfirmProps) {
  const { reduced } = useMotionPreference();
  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const max = useMotionValue(1);
  const [confirmed, setConfirmed] = useState(false);
  const [percent, setPercent] = useState(0);
  const drag = useRef<{ startX: number; start: number; rtl: boolean; active: boolean; samples: { t: number; x: number }[] } | null>(null);

  const onConfirmRef = useRef(onConfirm);
  useEffect(() => {
    onConfirmRef.current = onConfirm;
  }, [onConfirm]);

  // Measure the travel; keep the handle proportionally placed on resize.
  useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => {
      const prev = max.get();
      const next = Math.max(1, el.offsetWidth - HANDLE - PAD * 2);
      x.set((x.get() / prev) * next);
      max.set(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [max, x]);

  const clip = useTransform([x, max], ([v, m]) => `inset(0 ${(m as number) - (v as number)}px 0 0 round 9999px)`);
  const labelOpacity = useTransform([x, max], ([v, m]) => 1 - Math.min(1, ((v as number) / (m as number)) * 1.6));

  // Where the handle is heading: key presses step from here, not from mid-spring.
  const target = useRef(0);

  const move = (to: number) => {
    target.current = to;
    const controls = animate(x, to, reduced ? { duration: 0 } : spring.snappy);
    setPercent(Math.round((to / max.get()) * 100));
    return controls;
  };

  const confirm = () => {
    if (confirmed) return;
    move(max.get());
    setConfirmed(true);
    onConfirmRef.current();
  };

  useEffect(() => {
    if (!confirmed || resetAfter === null) return;
    const id = window.setTimeout(() => {
      setConfirmed(false);
      target.current = 0;
      setPercent(0);
      animate(x, 0, reduced ? { duration: 0 } : spring.snappy);
    }, resetAfter);
    return () => window.clearTimeout(id);
  }, [confirmed, resetAfter, reduced, x]);

  const locked = disabled || confirmed;

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (locked || event.button !== 0 || !event.isPrimary) return;
    drag.current = {
      startX: event.clientX,
      start: x.get(),
      rtl: getComputedStyle(event.currentTarget).direction === "rtl",
      active: false,
      samples: [],
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !event.isPrimary) return;
    const dx = (event.clientX - d.startX) * (d.rtl ? -1 : 1);
    if (!d.active) {
      if (Math.abs(dx) < gesture.dragStart) return;
      d.active = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    const raw = d.start + dx;
    const m = max.get();
    x.set(raw < 0 ? raw * gesture.rubberBand : raw > m ? m + (raw - m) * gesture.rubberBand : raw);
    d.samples.push({ t: event.timeStamp, x: dx });
    while (d.samples.length > 2 && event.timeStamp - d.samples[0]!.t > gesture.velocityWindow) d.samples.shift();
  };

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.active) return;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1];
    const span = first && last ? last.t - first.t : 0;
    const v = span >= MIN_SAMPLE_SPAN ? ((last!.x - first!.x) / span) * 1000 : 0;
    const progress = x.get() / max.get();
    // Velocity first, but a fling only counts from past halfway: no accidental confirms from a twitch.
    if ((v > gesture.flingVelocity && progress > 0.5) || progress >= gesture.confirmAt) confirm();
    else move(0);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (locked) return;
    const m = max.get();
    const step = m * KEY_STEP;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let to: number | null = null;
    switch (event.key) {
      case "ArrowRight":
        to = target.current + (rtl ? -step : step);
        break;
      case "ArrowLeft":
        to = target.current + (rtl ? step : -step);
        break;
      case "ArrowUp":
        to = target.current + step;
        break;
      case "ArrowDown":
        to = target.current - step;
        break;
      case "Home":
      case "Escape":
        to = 0;
        break;
      case "End":
        to = m;
        break;
    }
    if (to === null) return;
    event.preventDefault();
    to = Math.min(m, Math.max(0, to));
    if (to >= m * gesture.confirmAt) confirm();
    else move(to);
  };

  return (
    <div
      ref={trackRef}
      data-state={confirmed ? "confirmed" : "idle"}
      className={cn(
        "relative isolate h-14 w-80 max-w-full overflow-hidden rounded-full bg-[color-mix(in_oklch,var(--su-fg)_8%,transparent)] select-none",
        disabled && "opacity-40",
        className,
      )}
      {...rest}
    >
      <motion.span aria-hidden className="absolute inset-0 grid place-items-center ps-14 pe-6 text-sm font-medium text-su-muted" style={{ opacity: labelOpacity }}>
        {label}
      </motion.span>

      {/* Mirrored in RTL so "toward the end" is always positive x. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 rtl:-scale-x-100">
        <motion.div data-confirm-fill="" className="absolute inset-0 rounded-full bg-su-fg" style={{ clipPath: clip }} />
      </div>

      <AnimatePresence>
        {confirmed && (
          <motion.span
            key="done"
            className="absolute inset-0 grid place-items-center pe-14 text-sm font-medium text-su-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: dur.base, ease: ease.out } }}
            exit={{ opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
          >
            {confirmedLabel}
          </motion.span>
        )}
      </AnimatePresence>

      <div className="absolute inset-0 rtl:-scale-x-100">
        <motion.div
          role="slider"
          tabIndex={locked ? -1 : 0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={confirmed ? 100 : percent}
          aria-valuetext={confirmed ? String(confirmedLabel) : `${percent}%`}
          aria-disabled={locked || undefined}
          data-confirm-handle=""
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onKeyDown={onKeyDown}
          onBlur={() => {
            if (!confirmed && x.get() > 0) move(0);
          }}
          className={cn(
            "absolute top-1 left-1 grid size-12 touch-none place-items-center rounded-full bg-su-surface text-su-fg shadow-su-sm outline-none",
            locked ? "cursor-default" : "cursor-grab active:cursor-grabbing",
            "focus-visible:ring-2 focus-visible:ring-su-accent",
          )}
          style={{ x }}
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
            {confirmed ? (
              <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
