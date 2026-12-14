"use client";

import { AnimatePresence, motion, useAnimate } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useOutsidePress } from "@/components/select/listbox";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, scale, travel } from "@/lib/motion/tokens";

export interface NotificationBellProps {
  /** Unread count. Increases ring the bell once. */
  count: number;
  /** Panel contents, usually a list of notifications. */
  children: ReactNode;
  /** Called when the panel opens (e.g. to mark items read). */
  onOpen?: () => void;
  /** Panel heading. Default "Notifications". */
  label?: string;
  className?: string;
}

/**
 * A bell with an unread count. New notifications swing it once (a rare
 * moment, so it may be a little expressive); the count rolls; the panel
 * grows from the bell.
 */
export function NotificationBell({ count, children, onOpen, label = "Notifications", className }: NotificationBellProps) {
  const { reduced } = useMotionPreference();
  const [open, setOpen] = useState(false);
  const [scope, animate] = useAnimate<SVGSVGElement>();
  const prev = useRef(count);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  useOutsidePress(open, rootRef, () => setOpen(false));

  useEffect(() => {
    const grew = count > prev.current;
    prev.current = count;
    if (!grew || reduced || !scope.current) return;
    const s = distance.bellSwing;
    animate(scope.current, { rotate: [0, s, -s * 0.7, s * 0.4, -s * 0.2, 0] }, { duration: dur.slow * 2, ease: ease.out });
  }, [count, reduced, animate, scope]);

  const from = reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter, y: -distance.tooltipOffset };
  const name = count > 0 ? `${label}, ${count} unread` : label;

  return (
    <div
      ref={rootRef}
      className={cn("relative inline-block", className)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
    >
      <motion.button
        ref={buttonRef}
        type="button"
        aria-label={name}
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
        whileTap={reduced ? undefined : { scale: scale.press }}
        transition={{ duration: dur.instant, ease: ease.out }}
        className="relative grid size-11 cursor-pointer place-items-center rounded-full text-su-fg outline-none pointer-fine:hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent"
      >
        <svg ref={scope} viewBox="0 0 20 20" fill="none" aria-hidden className="size-5" style={{ transformOrigin: "50% 10%" }}>
          <path d="M5 8a5 5 0 0 1 10 0c0 4 1.5 5.5 1.5 5.5h-13S5 12 5 8Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M8.5 16a1.6 1.6 0 0 0 3 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <AnimatePresence>
          {count > 0 && (
            <motion.span
              aria-hidden
              data-bell-count=""
              className="absolute top-1.5 end-1 grid h-4 min-w-4 place-items-center overflow-hidden rounded-full bg-su-accent px-1 text-[10px] leading-none font-semibold text-su-bg tabular-nums"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: dur.fast, ease: ease.out }}
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={count}
                  initial={reduced ? { opacity: 0 } : { y: `${travel.lineIn * 100}%`, opacity: 0 }}
                  animate={{ y: 0, opacity: 1, transition: { duration: dur.base, ease: ease.out } }}
                  exit={reduced ? { opacity: 0 } : { y: `-${travel.lineOut * 100}%`, opacity: 0, transition: { duration: exitDur(dur.base) } }}
                >
                  {count > 99 ? "99+" : count}
                </motion.span>
              </AnimatePresence>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-label={label}
            className="absolute end-0 top-full z-30 mt-2 w-80 origin-top-right rounded-su-lg border border-su-border bg-su-surface shadow-su-md rtl:origin-top-left"
            initial={from}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: dur.base, ease: ease.out } }}
            exit={{ ...from, transition: { duration: exitDur(dur.base), ease: ease.out } }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
