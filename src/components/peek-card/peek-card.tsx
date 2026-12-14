"use client";

import { AnimatePresence, motion } from "motion/react";
import { cloneElement, useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { delay, distance, dur, ease, exitDur, scale } from "@/lib/motion/tokens";

export interface PeekCardProps extends Omit<ComponentPropsWithoutRef<"span">, "content"> {
  /** The trigger: one focusable element (a link or button). It gets `aria-describedby` pointing at the preview. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  /** The preview. Non-interactive: it describes the trigger. */
  content: ReactNode;
  /** Card width class. Default `w-72`. */
  cardClassName?: string;
}

/**
 * A preview that grows out of a link after a short hover or on keyboard
 * focus: profiles, docs, products. It describes the link, so screen readers
 * hear it once as the link's description.
 */
export function PeekCard({ children, content, cardClassName, className, ...rest }: PeekCardProps) {
  const { reduced, canHover } = useMotionPreference();
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const later = (next: boolean, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), ms);
  };
  const from = reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter, y: -distance.tooltipOffset };

  return (
    <span
      data-state={open ? "open" : "closed"}
      className={cn("relative inline-block", className)}
      onPointerEnter={(e) => canHover && e.pointerType === "mouse" && later(true, delay.tooltip * 1000)}
      onPointerLeave={(e) => e.pointerType === "mouse" && later(false, delay.tooltipSkip * 1000)}
      onFocus={() => later(true, 0)}
      onBlur={() => later(false, 0)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          later(false, 0);
        }
      }}
      {...rest}
    >
      {cloneElement(children, { "aria-describedby": `${id}-peek` })}
      {/* The description is always in the DOM for screen readers; the card is its visual copy. */}
      <span id={`${id}-peek`} className="sr-only">
        {content}
      </span>
      <AnimatePresence>
        {open && (
          <motion.span
            aria-hidden
            data-peek-card=""
            className={cn(
              "absolute start-0 top-full z-30 mt-2 block w-72 origin-top-left rounded-su-lg border border-su-border bg-su-surface p-4 text-start text-sm font-normal text-su-fg shadow-su-md rtl:origin-top-right",
              cardClassName,
            )}
            initial={from}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: dur.base, ease: ease.out } }}
            exit={{ ...from, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
