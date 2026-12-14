"use client";

import { motion } from "motion/react";
import { useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, scale, spring } from "@/lib/motion/tokens";

export interface ExpandingIconButtonProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** The icon shown at rest. Decorative. */
  icon: ReactNode;
  /** The label revealed on hover/focus. Always the accessible name. */
  label: string;
  /** Keep it expanded (e.g. on touch screens or as the main call to action). */
  expanded?: boolean;
}

/**
 * A round icon button that opens into a labelled pill on hover or focus.
 * Its box is always the full pill, so nothing around it moves: the surface
 * is revealed with `clip-path` and the label slides out from under the icon.
 */
export function ExpandingIconButton({
  icon,
  label,
  expanded: expandedProp,
  className,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  type = "button",
  ...rest
}: ExpandingIconButtonProps) {
  const { reduced, canHover } = useMotionPreference();
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const open = expandedProp ?? ((hover && canHover) || focus);

  // Closed: clip to the 44px circle at the start. In RTL the whole button is mirrored, contents un-mirrored.
  const closed = "inset(0 calc(100% - 44px) 0 0 round 9999px)";
  const openClip = "inset(0 0 0 0 round 9999px)";
  const t = reduced ? { duration: dur.fast, ease: ease.out } : spring.snappy;

  return (
    <motion.button
      type={type}
      aria-label={label}
      data-state={open ? "open" : "closed"}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        if (e.pointerType === "mouse") setHover(true);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        setHover(false);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        let visible = true;
        try {
          visible = e.currentTarget.matches(":focus-visible");
        } catch {
          // Engines without :focus-visible: treat focus as keyboard focus.
        }
        setFocus(visible);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        setFocus(false);
      }}
      whileTap={reduced ? undefined : { scale: scale.press }}
      className={cn(
        "group/eib relative inline-flex h-11 cursor-pointer items-center rounded-full text-sm font-medium outline-none select-none rtl:-scale-x-100",
        "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
        className,
      )}
      {...rest}
    >
      <motion.span
        aria-hidden
        data-eib-surface=""
        className="absolute inset-0 rounded-full bg-su-fg shadow-su-sm"
        initial={false}
        animate={{ clipPath: open ? openClip : closed }}
        transition={t}
      />
      <span aria-hidden className="relative grid size-11 shrink-0 place-items-center text-su-bg rtl:-scale-x-100 [&_svg]:size-4">
        {icon}
      </span>
      <motion.span
        aria-hidden
        className="relative pe-5 whitespace-nowrap text-su-bg rtl:-scale-x-100"
        initial={false}
        animate={reduced ? { opacity: open ? 1 : 0 } : { opacity: open ? 1 : 0, x: open ? 0 : -distance.tabSlide }}
        transition={reduced ? t : { ...spring.snappy, opacity: { duration: dur.fast, ease: ease.out } }}
      >
        {label}
      </motion.span>
    </motion.button>
  );
}
