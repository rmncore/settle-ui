"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { Spinner } from "@/components/button";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, gesture, spring } from "@/lib/motion/tokens";

export interface PullToRefreshProps extends Omit<ComponentPropsWithoutRef<"div">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Called on release past the threshold (or from the Refresh button). The list stays pulled until it settles. */
  onRefresh: () => Promise<void>;
  /** Visually hidden button name for keyboard and screen-reader users. Default "Refresh". */
  refreshLabel?: string;
}

/**
 * A scrolling list you can pull down from the top to refresh. The pull
 * resists more the further it goes, an arrow turns as you approach the
 * threshold, and releasing past it holds the list open while it loads.
 * Keyboard users get a Refresh button that appears on focus.
 */
export function PullToRefresh({ onRefresh, refreshLabel = "Refresh", className, children, ...rest }: PullToRefreshProps) {
  const { reduced } = useMotionPreference();
  const scrollRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const [refreshing, setRefreshing] = useState(false);
  const refreshingRef = useRef(false);
  const onRefreshRef = useRef(onRefresh);
  useEffect(() => {
    onRefreshRef.current = onRefresh;
  }, [onRefresh]);

  const threshold = distance.pullRefresh;
  const progress = useTransform(y, [0, threshold], [0, 1], { clamp: true });
  const arrowRotate = useTransform(progress, [0.6, 1], [0, 180]);
  const indicatorOpacity = useTransform(y, [0, threshold * 0.4], [0, 1]);

  const run = async () => {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    setRefreshing(true);
    animate(y, threshold, reduced ? { duration: 0 } : spring.snappy);
    try {
      await onRefreshRef.current();
    } finally {
      refreshingRef.current = false;
      setRefreshing(false);
      animate(y, 0, reduced ? { duration: 0 } : spring.snappy);
    }
  };
  const runRef = useRef(run);
  useEffect(() => {
    runRef.current = run;
  });

  // Touch: non-passive move so we can stop the page from scrolling while pulling.
  // Mouse: pointer events, so it can be tried on a desktop too.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let start: { x: number; y: number } | null = null;
    let pulling = false;

    const begin = (x: number, py: number) => {
      start = el.scrollTop <= 0 && !refreshingRef.current ? { x, y: py } : null;
      pulling = false;
    };
    const move = (x: number, py: number, e: Event) => {
      if (!start) return;
      const dy = py - start.y;
      const dx = x - start.x;
      if (!pulling) {
        if (Math.abs(dy) < gesture.dragStart && Math.abs(dx) < gesture.dragStart) return;
        if (dy <= 0 || Math.abs(dx) > Math.abs(dy)) {
          start = null;
          return;
        }
        pulling = true;
      }
      e.preventDefault();
      // Half-speed up to the threshold, then rubber-band resistance beyond it.
      const soft = dy * 0.5;
      const resisted = soft < threshold ? soft : threshold + (soft - threshold) * gesture.rubberBand;
      y.set(Math.max(0, resisted));
    };
    const end = () => {
      if (pulling) {
        if (y.get() >= threshold) void runRef.current();
        else animate(y, 0, reduced ? { duration: 0 } : spring.snappy);
      }
      start = null;
      pulling = false;
    };

    const ts = (e: TouchEvent) => e.touches.length === 1 && begin(e.touches[0]!.clientX, e.touches[0]!.clientY);
    const tm = (e: TouchEvent) => e.touches.length === 1 && move(e.touches[0]!.clientX, e.touches[0]!.clientY, e);
    const pd = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      begin(e.clientX, e.clientY);
    };
    const pm = (e: PointerEvent) => e.pointerType === "mouse" && move(e.clientX, e.clientY, e);
    const pu = (e: PointerEvent) => e.pointerType === "mouse" && end();

    el.addEventListener("touchstart", ts, { passive: true });
    el.addEventListener("touchmove", tm, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    el.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    return () => {
      el.removeEventListener("touchstart", ts);
      el.removeEventListener("touchmove", tm);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
      el.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
    };
  }, [y, threshold, reduced]);

  return (
    <div className={cn("relative overflow-hidden", className)} {...rest}>
      <motion.div
        aria-hidden
        data-pull-indicator=""
        className="pointer-events-none absolute inset-x-0 top-0 grid place-items-center text-su-muted"
        style={{ height: threshold, opacity: indicatorOpacity }}
      >
        {refreshing ? (
          <Spinner spinning={!reduced} className="size-5" />
        ) : (
          <motion.svg viewBox="0 0 16 16" fill="none" className="size-4" style={{ rotate: arrowRotate }}>
            <path d="M8 3v10M4 9l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
        )}
      </motion.div>
      <button
        type="button"
        onClick={() => void run()}
        disabled={refreshing}
        className="sr-only z-10 focus-visible:not-sr-only focus-visible:absolute focus-visible:start-1/2 focus-visible:top-2 focus-visible:-translate-x-1/2 focus-visible:rounded-full focus-visible:bg-su-surface focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:shadow-su-sm focus-visible:ring-2 focus-visible:ring-su-accent"
      >
        {refreshLabel}
      </button>
      <motion.div
        ref={scrollRef}
        data-pull-scroller=""
        // Above the indicator, which it uncovers as it slides down.
        className="relative z-[1] h-full touch-pan-y overflow-y-auto overscroll-y-contain bg-su-bg select-none"
        style={{ y }}
        aria-busy={refreshing}
      >
        {children}
      </motion.div>
      <div role="status" className="sr-only">
        {refreshing ? "Refreshing" : ""}
      </div>
    </div>
  );
}
