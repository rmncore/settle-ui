"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, scale, travel } from "@/lib/motion/tokens";

export interface SelectionBarProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Number of selected items. The bar shows while it's above 0. */
  count: number;
  /** Noun for the count, e.g. `(n) => n === 1 ? "photo" : "photos"`. Default "selected". */
  noun?: (count: number) => string;
  /** Action buttons. */
  children: ReactNode;
  /** Clears the selection. Adds a clear button. */
  onClear?: () => void;
}

/**
 * A floating bar of bulk actions that rises from the bottom edge when you
 * select something. The count rolls as it changes; it sinks away when the
 * selection is cleared.
 */
export function SelectionBar({ count, noun, onClear, className, children, ...rest }: SelectionBarProps) {
  const { reduced } = useMotionPreference();
  const words = noun ? `${count} ${noun(count)}` : `${count} selected`;
  const from = reduced ? { opacity: 0 } : { opacity: 0, y: "120%", scale: scale.enter };

  return (
    <div className={cn("pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4", className)} {...rest}>
      <div role="status" className="sr-only">
        {count > 0 ? words : ""}
      </div>
      <AnimatePresence>
        {count > 0 && (
          <motion.div
            role="toolbar"
            aria-label="Selection actions"
            className="pointer-events-auto flex items-center gap-1 rounded-full border border-su-border bg-su-fg py-1.5 ps-2 pe-1.5 text-su-bg shadow-su-md"
            initial={from}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: dur.slow, ease: ease.drawer } }}
            exit={{ ...from, transition: { duration: exitDur(dur.slow), ease: ease.drawer } }}
          >
            {onClear && (
              <button
                type="button"
                aria-label="Clear selection"
                onClick={onClear}
                className="grid size-9 cursor-pointer place-items-center rounded-full outline-none hover:bg-su-bg/15 focus-visible:ring-2 focus-visible:ring-su-accent"
              >
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5">
                  <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            )}
            <span aria-hidden className="inline-flex items-center gap-1 ps-1 pe-3 text-sm font-medium tabular-nums">
              <span className="relative inline-grid overflow-hidden">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={count}
                    className="col-start-1 row-start-1"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: `${travel.lineIn * 100}%`, filter: `blur(${distance.crossfadeBlur}px)` }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: dur.base, ease: ease.out } }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: `-${travel.lineOut * 100}%`, transition: { duration: exitDur(dur.base), ease: ease.out } }}
                  >
                    {count}
                  </motion.span>
                </AnimatePresence>
              </span>
              {noun ? noun(count) : "selected"}
            </span>
            <span aria-hidden className="h-5 w-px bg-su-bg/20" />
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** A button styled for the selection bar. */
export function SelectionAction({ className, ...rest }: ComponentPropsWithoutRef<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-sm font-medium outline-none hover:bg-su-bg/15 focus-visible:ring-2 focus-visible:ring-su-accent",
        className,
      )}
      {...rest}
    />
  );
}
