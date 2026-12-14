"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type ComponentPropsWithoutRef, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, scale } from "@/lib/motion/tokens";

export interface RippleButtonProps
  extends Omit<ComponentPropsWithoutRef<"button">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** `primary` (ink) or `secondary` (raised surface). Default `primary`. */
  variant?: "primary" | "secondary";
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

/** Ripples kept at once; older ones are dropped so mashing never piles up layers. */
const MAX_RIPPLES = 3;

/**
 * A button whose press sends a soft ring of light out from the exact point
 * you touched (from the centre for keyboard presses). The ring expands at
 * `dur.slow` and fades; several can overlap.
 */
export function RippleButton({
  variant = "primary",
  className,
  children,
  onPointerDown,
  onKeyDown,
  type = "button",
  disabled,
  ...rest
}: RippleButtonProps) {
  const { reduced } = useMotionPreference();
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const next = useRef(0);

  const spawn = (el: HTMLElement, clientX?: number, clientY?: number) => {
    const r = el.getBoundingClientRect();
    const x = clientX === undefined ? r.width / 2 : clientX - r.left;
    const y = clientY === undefined ? r.height / 2 : clientY - r.top;
    // Big enough to reach the farthest corner from the press point.
    const size = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    setRipples((list) => [...list.slice(-(MAX_RIPPLES - 1)), { id: next.current++, x, y, size }]);
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
        onPointerDown?.(event);
        if (!disabled && event.button === 0) spawn(event.currentTarget, event.clientX, event.clientY);
      }}
      onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(event);
        if (!disabled && !event.repeat && (event.key === "Enter" || event.key === " ")) spawn(event.currentTarget);
      }}
      whileTap={reduced || disabled ? undefined : { scale: scale.press }}
      transition={{ duration: dur.instant, ease: ease.out }}
      className={cn(
        "relative isolate inline-flex h-11 cursor-pointer items-center justify-center overflow-hidden rounded-full px-6 text-sm font-medium whitespace-nowrap outline-none select-none",
        "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg disabled:cursor-not-allowed disabled:opacity-40",
        variant === "primary"
          ? "bg-su-fg text-su-bg shadow-su-sm"
          : "border border-su-border bg-su-surface text-su-fg shadow-su-sm",
        className,
      )}
      {...rest}
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              data-ripple=""
              className="absolute rounded-full bg-current"
              style={{ left: r.x - r.size / 2, top: r.y - r.size / 2, width: r.size, height: r.size }}
              // The ring starts from the touch point itself: a ripple is the one thing that should.
              initial={reduced ? { opacity: 0.14, scale: 1 } : { opacity: 0.18, scale: 0.08 }}
              animate={reduced ? { opacity: 0 } : { opacity: 0, scale: 1 }}
              transition={
                reduced
                  ? { duration: dur.base, ease: ease.out }
                  : { scale: { duration: dur.slow, ease: ease.out }, opacity: { duration: dur.scene, ease: ease.out } }
              }
              onAnimationComplete={() => setRipples((list) => list.filter((x) => x.id !== r.id))}
            />
          ))}
        </AnimatePresence>
      </span>
      {children}
    </motion.button>
  );
}
