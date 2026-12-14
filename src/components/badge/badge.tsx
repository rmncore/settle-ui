"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, scale } from "@/lib/motion/tokens";

export interface BadgeProps
  extends Omit<ComponentPropsWithoutRef<"span">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** `neutral` (default), `accent` (the one accent colour) or `outline`. */
  tone?: "neutral" | "accent" | "outline";
  /** Leading status dot. `live` pings slowly to show something is happening now. */
  dot?: "static" | "live";
  /** Makes the badge a removable chip with a named remove button. */
  onRemove?: () => void;
  /** Name of the remove button. Default: "Remove" + the badge text when it's a string. */
  removeLabel?: string;
  children: ReactNode;
}

const TONES = {
  neutral: "bg-su-border text-su-fg",
  accent: "bg-su-accent/12 text-su-accent",
  outline: "border border-su-border text-su-fg",
};

/**
 * A small status label. Optional dot (a slow ping when `live`) and an
 * optional remove button that turns it into a chip. To animate chips
 * arriving and leaving, render them inside `AnimatePresence`: the badge
 * enters from `scale.enter` and leaves the same way.
 */
export function Badge({ tone = "neutral", dot, onRemove, removeLabel, className, children, ...rest }: BadgeProps) {
  const { reduced } = useMotionPreference();
  const dotRef = useRef<HTMLSpanElement>(null);
  const dotInView = useInView(dotRef);
  const name = removeLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove");

  return (
    <motion.span
      layout={reduced ? false : "position"}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter }}
      transition={{ duration: reduced ? dur.fast : dur.base, ease: ease.out }}
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap tabular-nums",
        onRemove && "pe-1",
        TONES[tone],
        className,
      )}
      {...rest}
    >
      {dot && (
        <span ref={dotRef} aria-hidden className="relative inline-flex size-1.5">
          {dot === "live" && !reduced && (
            <span
              data-badge-ping=""
              className="absolute inset-0 animate-[su-ping_var(--su-dur-ping)_var(--su-ease-out)_infinite] rounded-full bg-current"
              // The ping is the only endless loop on a badge: hold it while the badge is offscreen.
              style={{ animationPlayState: dotInView ? "running" : "paused" }}
            />
          )}
          <span className="relative size-1.5 rounded-full bg-current" />
        </span>
      )}
      {children}
      {onRemove && (
        <button
          type="button"
          aria-label={name}
          onClick={onRemove}
          className="relative grid size-4 cursor-pointer place-items-center rounded-full opacity-60 outline-none before:absolute before:-inset-3.5 before:content-[''] hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-su-accent"
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-2.5">
            <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </motion.span>
  );
}
