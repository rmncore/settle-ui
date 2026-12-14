"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, radius, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface StatusPillProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Collapsed content. Stays as the header row when expanded. */
  summary: ReactNode;
  /** Details shown when expanded. */
  children: ReactNode;
  /** Whether the card is open (controlled). */
  expanded?: boolean;
  /** Whether the card starts open (uncontrolled). */
  defaultExpanded?: boolean;
  /** Called with the next open state when the user toggles. */
  onExpandedChange?: (expanded: boolean) => void;
}

/** A status pill that morphs into a card with details — one surface, never two panels. */
export function StatusPill({
  summary,
  children,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  className,
  ...rest
}: StatusPillProps) {
  const [expanded, setExpanded] = useControllableState({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  });
  const { reduced } = useMotionPreference();
  const detailsId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setExpanded(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [expanded, setExpanded]);

  const morph = reduced ? { duration: 0 } : spring.layout;

  return (
    <motion.div
      ref={rootRef}
      // Under reduced motion there is no morph at all: even a 0s layout animation projects a frame.
      layout={!reduced}
      transition={morph}
      data-state={expanded ? "open" : "closed"}
      onKeyDown={(event) => {
        if (event.key === "Escape" && expanded) {
          event.stopPropagation();
          setExpanded(false);
          buttonRef.current?.focus();
        }
      }}
      className={cn(
        "relative flex flex-col overflow-hidden bg-su-fg text-su-bg shadow-su-md",
        expanded ? "w-[min(22rem,calc(100vw-2rem))]" : "w-auto",
        className,
      )}
      style={{ borderRadius: expanded ? radius.xl : radius.pill }}
      {...rest}
    >
      <motion.button
        ref={buttonRef}
        layout={reduced ? false : "position"}
        transition={morph}
        type="button"
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => setExpanded(!expanded)}
        className={cn(
          "flex min-h-11 cursor-pointer items-center gap-2.5 px-4 text-left text-sm font-medium outline-none",
          "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-inset",
          expanded ? "rounded-t-su-xl pt-2" : "rounded-full",
        )}
      >
        {summary}
      </motion.button>
      <AnimatePresence initial={false} mode="popLayout">
        {expanded && (
          <motion.div
            key="details"
            id={detailsId}
            role="region"
            aria-label="Details"
            layout={reduced ? false : "position"}
            initial={{ opacity: 0, y: reduced ? 0 : 6 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { delay: reduced ? 0 : dur.instant, duration: reduced ? dur.fast : dur.base, ease: ease.out },
            }}
            exit={{ opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
            className="max-h-[60svh] overflow-y-auto px-4 pb-4"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
