"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, scale } from "@/lib/motion/tokens";

export interface MorphingIconProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /** Key of the icon to show. Changing it swaps icons. */
  current: string;
  /** Icons by key. Decorative: name the surrounding control instead. */
  icons: Record<string, ReactNode>;
}

/** Quarter-turn lean the outgoing icon leaves with; the incoming one arrives from the opposite lean. */
const TURN = 45;

/**
 * Swaps between icons with a short twist: the old one turns away, shrinks a
 * little and blurs while the new one turns in from the other side. Use it for
 * copy → copied, play → pause, sun → moon.
 */
export function MorphingIcon({ current, icons, className, ...rest }: MorphingIconProps) {
  const { reduced } = useMotionPreference();
  const blur = `blur(${distance.crossfadeBlur}px)`;
  return (
    <span aria-hidden className={cn("relative inline-grid size-4 place-items-center [&_svg]:size-full", className)} {...rest}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={current}
          data-morphing-icon={current}
          className="col-start-1 row-start-1 grid size-full place-items-center"
          initial={reduced ? { opacity: 0 } : { opacity: 0, rotate: -TURN, scale: scale.enter, filter: blur }}
          animate={{ opacity: 1, rotate: 0, scale: 1, filter: "blur(0px)", transition: { duration: reduced ? dur.fast : dur.base, ease: ease.out } }}
          exit={
            reduced
              ? { opacity: 0, transition: { duration: exitDur(dur.fast) } }
              : { opacity: 0, rotate: TURN, scale: scale.enter, filter: blur, transition: { duration: exitDur(dur.base), ease: ease.out } }
          }
        >
          {icons[current]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
