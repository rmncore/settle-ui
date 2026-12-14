"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { delay, distance, dur, ease, exitDur, scale } from "@/lib/motion/tokens";

export type TooltipSide = "top" | "bottom" | "left" | "right";

export interface TooltipProps extends Omit<ComponentPropsWithoutRef<"span">, "content"> {
  /** The tip. Keep it short; it is announced as the trigger's description. */
  content: ReactNode;
  /** Which side of the trigger it appears on. Default `top`. Left/right follow physical sides. */
  side?: TooltipSide;
  /** A single focusable element (usually a button). It receives `aria-describedby`. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  /** Hover delay in seconds before opening. Default `delay.tooltip`. Focus opens immediately. */
  openDelay?: number;
}

/** Shared across tooltips: when one closed recently, the next opens without delay. */
let lastClosedAt = -Infinity;

function isFocusVisible(el: HTMLElement) {
  try {
    return el.matches(":focus-visible");
  } catch {
    // Engines without :focus-visible: treat focus as keyboard focus.
    return true;
  }
}

const POSITION: Record<TooltipSide, string> = {
  top: "bottom-full left-1/2 -translate-x-1/2 pb-2",
  bottom: "top-full left-1/2 -translate-x-1/2 pt-2",
  left: "right-full top-1/2 -translate-y-1/2 pe-2",
  right: "left-full top-1/2 -translate-y-1/2 ps-2",
};

/** Transform origin on the trigger's side, so the tip grows out of it. */
const ORIGIN: Record<TooltipSide, string> = {
  top: "50% 100%",
  bottom: "50% 0%",
  left: "100% 50%",
  right: "0% 50%",
};

/** Offset toward the trigger at the start of the entrance. */
const FROM: Record<TooltipSide, { x?: number; y?: number }> = {
  top: { y: distance.tooltipOffset },
  bottom: { y: -distance.tooltipOffset },
  left: { x: distance.tooltipOffset },
  right: { x: -distance.tooltipOffset },
};

/**
 * A short description that grows out of the side of its trigger. Opens on
 * hover after a short delay (instantly while scanning a toolbar) and at once
 * on keyboard focus; Escape dismisses it.
 */
export function Tooltip({
  content,
  side = "top",
  children,
  openDelay = delay.tooltip,
  className,
  ...rest
}: TooltipProps) {
  const { reduced, canHover } = useMotionPreference();
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();

  const clear = () => window.clearTimeout(timer.current);
  useEffect(() => {
    const t = timer;
    return () => window.clearTimeout(t.current);
  }, []);

  const show = (immediate: boolean) => {
    clear();
    const skip = performance.now() - lastClosedAt < delay.tooltipSkip * 1000;
    if (immediate || skip || openDelay <= 0) setOpen(true);
    else timer.current = window.setTimeout(() => setOpen(true), openDelay * 1000);
  };

  const hide = () => {
    clear();
    setOpen((was) => {
      if (was) lastClosedAt = performance.now();
      return false;
    });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      lastClosedAt = performance.now();
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const trigger = isValidElement(children)
    ? cloneElement(children, {
        "aria-describedby": [children.props["aria-describedby"], id].filter(Boolean).join(" "),
      })
    : children;

  const enter = reduced
    ? { opacity: 1 }
    : { opacity: 1, scale: 1, x: 0, y: 0 };
  const initial = reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter, ...FROM[side] };

  return (
    <span
      className={cn("relative inline-flex", className)}
      data-state={open ? "open" : "closed"}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && canHover) show(false);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") hide();
      }}
      onPointerDown={hide}
      onFocus={(event: FocusEvent<HTMLSpanElement>) => {
        // Keyboard focus only: a click also focuses, and shouldn't pop a tip.
        if (isFocusVisible(event.target as HTMLElement)) show(true);
      }}
      onBlur={hide}
      {...rest}
    >
      {trigger}
      {/* The description is always in the DOM so aria-describedby resolves; only the bubble animates. */}
      <span
        className={cn("pointer-events-none absolute z-50 w-max max-w-64", POSITION[side])}
      >
        {/* Hidden from the reading order; still read through aria-describedby. */}
        <span id={id} role="tooltip" hidden>
          {content}
        </span>
        <AnimatePresence>
          {open && (
            <motion.span
              aria-hidden
              data-tooltip-bubble=""
              data-side={side}
              className="block rounded-su-sm bg-su-fg px-2.5 py-1.5 text-xs leading-snug font-medium text-su-bg shadow-su-md"
              style={{ transformOrigin: ORIGIN[side] }}
              initial={initial}
              animate={enter}
              exit={{
                ...initial,
                transition: { duration: exitDur(dur.fast), ease: ease.out },
              }}
              transition={{ duration: dur.fast, ease: ease.out }}
            >
              {content}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </span>
  );
}
