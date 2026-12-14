"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useState, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, follow } from "@/lib/motion/tokens";

export interface CursorAreaProps extends ComponentPropsWithoutRef<"div"> {
  /** Elements the ring grows around. Default: links, buttons and `[data-cursor]`. */
  targets?: string;
}

/**
 * A soft ring that trails the mouse inside an area and grows when it reaches
 * something clickable, showing that element's `data-cursor` label if it has
 * one ("View", "Play"). The real cursor stays; this only adds a little
 * weight to it. Mouse only; off under reduced motion.
 */
export function CursorArea({ targets = "a, button, [data-cursor]", className, children, ...rest }: CursorAreaProps) {
  const { reduced, canHover } = useMotionPreference();
  const [inside, setInside] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [onTarget, setOnTarget] = useState(false);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, follow.soft);
  const y = useSpring(py, follow.soft);
  const size = onTarget ? distance.cursorRingTarget : distance.cursorRing;
  const left = useTransform(x, (v) => v - distance.cursorRingTarget / 2);
  const top = useTransform(y, (v) => v - distance.cursorRingTarget / 2);
  const enabled = canHover && !reduced;

  return (
    <div
      data-cursor-area={inside ? "active" : "idle"}
      className={cn("relative", className)}
      onPointerEnter={(e) => {
        if (!enabled || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.jump(e.clientX - r.left);
        y.jump(e.clientY - r.top);
        setInside(true);
      }}
      onPointerMove={(e) => {
        if (!enabled || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set(e.clientX - r.left);
        py.set(e.clientY - r.top);
        // Only re-render when the target under the pointer changes, not on every move.
        const hit = (e.target as Element).closest?.(targets);
        const nextLabel = hit?.getAttribute("data-cursor") || null;
        if (!!hit !== onTarget) setOnTarget(!!hit);
        if (nextLabel !== label) setLabel(nextLabel);
      }}
      onPointerLeave={() => {
        setInside(false);
        setOnTarget(false);
        setLabel(null);
      }}
      {...rest}
    >
      {children}
      {enabled && (
        <motion.div
          aria-hidden
          data-cursor-ring=""
          className="pointer-events-none absolute top-0 left-0 z-20 grid place-items-center"
          style={{ x: left, y: top, width: distance.cursorRingTarget, height: distance.cursorRingTarget }}
        >
          <motion.span
            className={cn(
              "grid size-full place-items-center rounded-full border text-[11px] font-medium",
              label ? "border-transparent bg-su-fg text-su-bg" : "border-su-fg/40",
            )}
            initial={false}
            animate={{ opacity: inside ? 1 : 0, scale: size / distance.cursorRingTarget }}
            transition={{ duration: dur.base, ease: ease.out }}
          >
            {label}
          </motion.span>
        </motion.div>
      )}
    </div>
  );
}
