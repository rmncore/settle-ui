"use client";

import { AnimatePresence, motion, useIsPresent } from "motion/react";
import type { ComponentPropsWithoutRef, Ref } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, opacity, spring, travel } from "@/lib/motion/tokens";

/** Default number of lines kept on screen: enough context, still one glance. Layout, not timing. */
export const REEL_VISIBLE_LINES = 4;

/** Opacity of older lines (`opacity.recent`, `opacity.faded`). */
export const REEL_OPACITY = { recent: opacity.recent, oldest: opacity.faded } as const;

/** Travel as a fraction of a line's own height (`travel.lineIn`, `travel.lineOut`). */
const REEL_TRAVEL = { enter: `${travel.lineIn * 100}%`, exit: `${-travel.lineOut * 100}%` } as const;

/** Opacity for a line `age` steps older than the newest, with `visible` lines on screen. */
export function lineOpacity(age: number, visible: number) {
  if (age <= 0) return 1;
  if (visible <= 2) return REEL_OPACITY.recent;
  const t = Math.min(1, (age - 1) / (visible - 2));
  return REEL_OPACITY.recent + (REEL_OPACITY.oldest - REEL_OPACITY.recent) * t;
}

export interface TextReelProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** The whole history, oldest first. Append to it; the reel shows the last `maxVisible`. */
  lines: readonly string[];
  /** Lines kept on screen. Default `REEL_VISIBLE_LINES`. */
  maxVisible?: number;
}

/**
 * A column of streaming lines: new ones rise in at the bottom, older ones step
 * up and dim, the oldest leaves at the top. A polite live log for assistive tech.
 */
export function TextReel({
  lines,
  maxVisible = REEL_VISIBLE_LINES,
  className,
  style,
  ...rest
}: TextReelProps) {
  const { reduced } = useMotionPreference();
  const visible = Math.max(1, Math.floor(maxVisible));
  const start = Math.max(0, lines.length - visible);
  const shown = lines.slice(start);

  return (
    <div
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      className={cn(
        "flex flex-col justify-end overflow-clip [overflow-clip-margin:0.5lh] [--su-reel-gap:0.625rem]",
        className,
      )}
      style={{
        height: `calc(${visible} * 1lh + ${visible - 1} * var(--su-reel-gap))`,
        ...style,
      }}
      {...rest}
    >
      <ol className="relative flex flex-col gap-(--su-reel-gap)">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((text, i) => (
            <ReelLine
              key={start + i}
              text={text}
              opacity={lineOpacity(shown.length - 1 - i, visible)}
              reduced={reduced}
            />
          ))}
        </AnimatePresence>
      </ol>
    </div>
  );
}

function ReelLine({
  ref,
  text,
  opacity,
  reduced,
}: {
  ref?: Ref<HTMLLIElement>;
  text: string;
  opacity: number;
  reduced: boolean;
}) {
  const isPresent = useIsPresent();
  const fade = { duration: dur.fast, ease: ease.out };

  return (
    <motion.li
      ref={ref}
      data-reel-line=""
      aria-hidden={isPresent ? undefined : true}
      layout={reduced ? false : "position"}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: REEL_TRAVEL.enter }}
      animate={reduced ? { opacity } : { opacity, y: "0%" }}
      exit={
        reduced
          ? { opacity: 0, transition: fade }
          : {
              opacity: 0,
              y: REEL_TRAVEL.exit,
              transition: { duration: exitDur(dur.base), ease: ease.out },
            }
      }
      transition={
        reduced
          ? fade
          : {
              default: spring.layout,
              layout: spring.layout,
              opacity: { duration: dur.base, ease: ease.out },
            }
      }
      className="text-pretty"
    >
      {text}
    </motion.li>
  );
}
