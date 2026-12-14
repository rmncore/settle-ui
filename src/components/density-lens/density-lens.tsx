"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, follow, magnify, scale } from "@/lib/motion/tokens";

export interface DensityLensProps extends ComponentPropsWithoutRef<"div"> {
  /** Lens diameter in px. Default 160. */
  size?: number;
  /** Magnification. Default `magnify.scale`. */
  zoom?: number;
}

/**
 * A magnifying lens for dense content (charts, maps, fine print). On a mouse
 * it follows the pointer through a soft spring and shows a sharp, enlarged
 * copy of what's beneath. The content itself is untouched and fully
 * readable; the lens is a visual aid only.
 */
export function DensityLens({ size = 160, zoom = magnify.scale, className, children, ...rest }: DensityLensProps) {
  const { reduced, canHover } = useMotionPreference();
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [width, setWidth] = useState<number | undefined>(undefined);
  // The copy inside the lens must lay out at the original width, or it would wrap differently.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth));
    ro.observe(el);
    setWidth(el.offsetWidth);
    return () => ro.disconnect();
  }, []);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, follow.soft);
  const sy = useSpring(py, follow.soft);
  const x = reduced ? px : sx;
  const y = reduced ? py : sy;
  // The lens sits centred on the point; the copy inside is scaled about the same point.
  const lensX = useTransform(x, (v) => v - size / 2);
  const lensY = useTransform(y, (v) => v - size / 2);
  const copyX = useTransform(x, (v) => size / 2 - v * zoom);
  const copyY = useTransform(y, (v) => size / 2 - v * zoom);

  const enabled = canHover;

  return (
    <div
      ref={ref}
      data-density-lens={active ? "on" : "off"}
      className={cn("relative", enabled && "cursor-none", className)}
      onPointerEnter={(e) => {
        if (!enabled || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        // Jump to the entry point so the spring doesn't fly in from the corner.
        px.jump(e.clientX - r.left);
        py.jump(e.clientY - r.top);
        sx.jump(e.clientX - r.left);
        sy.jump(e.clientY - r.top);
        setActive(true);
      }}
      onPointerMove={(e) => {
        if (!enabled || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set(e.clientX - r.left);
        py.set(e.clientY - r.top);
      }}
      onPointerLeave={() => setActive(false)}
      {...rest}
    >
      {children}
      {enabled && (
        <motion.div
          aria-hidden
          data-lens=""
          className="pointer-events-none absolute top-0 left-0 overflow-hidden rounded-full border border-su-border bg-su-bg shadow-su-md"
          style={{ width: size, height: size, x: lensX, y: lensY }}
          initial={false}
          animate={{ opacity: active ? 1 : 0, scale: active || reduced ? 1 : scale.enter }}
          transition={{ duration: dur.fast, ease: ease.out }}
        >
          <motion.div
            inert
            className="absolute top-0 left-0 origin-top-left"
            style={{ x: copyX, y: copyY, scale: zoom, width }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
