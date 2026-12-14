"use client";

import { motion } from "motion/react";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, scale, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface MenuToggleProps
  extends Omit<ComponentPropsWithoutRef<"button">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Open (controlled). */
  open?: boolean;
  /** Initially open when uncontrolled. */
  defaultOpen?: boolean;
  /** Called with the new state. */
  onOpenChange?: (open: boolean) => void;
  /** Accessible name. Default "Menu". The open state is conveyed by `aria-expanded`. */
  label?: string;
}

/** Vertical gap between the bars, in viewBox units (24 × 24). */
const GAP = 6;

/**
 * The three-bar menu button that folds into a close mark: the outer bars
 * slide to the middle and cross while the middle one shrinks away.
 * Pair `aria-controls` with the menu it opens.
 */
export function MenuToggle({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  label = "Menu",
  className,
  onClick,
  type = "button",
  ...rest
}: MenuToggleProps) {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  const { reduced } = useMotionPreference();
  const t = reduced ? { duration: 0 } : spring.snappy;
  const bar = { stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round" as const, x1: 5, x2: 19 };

  return (
    <motion.button
      type={type}
      aria-label={label}
      aria-expanded={open}
      data-state={open ? "open" : "closed"}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(!open);
      }}
      whileTap={reduced ? undefined : { scale: scale.press }}
      transition={{ duration: dur.instant, ease: ease.out }}
      className={cn(
        "grid size-11 cursor-pointer place-items-center rounded-full text-su-fg outline-none transition-colors duration-(--su-dur-fast) ease-su-standard pointer-fine:hover:bg-su-border",
        "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
        className,
      )}
      {...rest}
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden className="size-6 overflow-visible">
        <motion.line {...bar} y1={12} y2={12} initial={false} animate={open ? { y: 0, rotate: 45 } : { y: -GAP, rotate: 0 }} transition={t} style={{ originX: "50%", originY: "50%" }} />
        <motion.line {...bar} y1={12} y2={12} initial={false} animate={{ opacity: open ? 0 : 1, scaleX: open ? 0.2 : 1 }} transition={reduced ? t : { duration: dur.fast, ease: ease.out }} />
        <motion.line {...bar} y1={12} y2={12} initial={false} animate={open ? { y: 0, rotate: -45 } : { y: GAP, rotate: 0 }} transition={t} style={{ originX: "50%", originY: "50%" }} />
      </svg>
    </motion.button>
  );
}
