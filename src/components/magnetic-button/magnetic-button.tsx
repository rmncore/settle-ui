"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { ComponentPropsWithoutRef, PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { follow, magnetic } from "@/lib/motion/tokens";

export interface MagneticProps
  extends Omit<ComponentPropsWithoutRef<"span">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** The element pulled toward the pointer, usually one button. */
  children: ReactNode;
  /** Fraction of the pointer's offset the element follows. Default `magnetic.buttonPull`. */
  pull?: number;
  /** Max offset in px. Default `magnetic.buttonMax`. */
  max?: number;
  /** Extra px of pointer range around the element that already attracts it. Default 24. */
  range?: number;
}

const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));

/**
 * Pulls its child toward the pointer through a spring. Fine pointers only; it
 * lets go with the same spring when the pointer leaves.
 */
export function Magnetic({
  children,
  pull = magnetic.buttonPull,
  max = magnetic.buttonMax,
  range = 24,
  className,
  style,
  ...rest
}: MagneticProps) {
  const { reduced, canHover } = useMotionPreference();
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const x = useSpring(tx, follow.soft);
  const y = useSpring(ty, follow.soft);
  const active = canHover && !reduced;

  const onMove = (event: PointerEvent<HTMLSpanElement>) => {
    if (!active || event.pointerType !== "mouse") return;
    const r = event.currentTarget.getBoundingClientRect();
    tx.set(clamp((event.clientX - (r.left + r.width / 2)) * pull, max));
    ty.set(clamp((event.clientY - (r.top + r.height / 2)) * pull, max));
  };
  const reset = () => {
    tx.set(0);
    ty.set(0);
  };

  return (
    // The outer span widens the attraction zone by `range` without changing layout.
    <span
      data-magnetic=""
      className={cn("relative inline-flex", className)}
      style={{ ...style, padding: range, margin: -range }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      {...rest}
    >
      <motion.span className="inline-flex" style={{ x, y }} data-magnetic-body="">
        {children}
      </motion.span>
    </span>
  );
}
