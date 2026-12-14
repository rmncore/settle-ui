"use client";

import { AnimatePresence, motion, useInView, type Variants } from "motion/react";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { cycle, distance, dur, ease, exitDur, stagger, travel } from "@/lib/motion/tokens";

/** Default time each word stays, in ms (`cycle.flip`). */
export const FLIP_INTERVAL = cycle.flip * 1000;

/** Vertical travel of a word, % of its own height (`travel.flip`). */
const FLIP_TRAVEL = travel.flip * 100;

/** Last word of a phrase starts within this many seconds (`stagger.cap`). */
const STAGGER_CAP = stagger.cap;

/** Elements whose focus should pause a FlipText placed inside them. */
const FOCUSABLE_ANCESTOR = "a[href], button, summary, [tabindex], label";

export interface FlipTextProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /** Words or short phrases shown in order and looped. */
  words: readonly string[];
  /** Milliseconds each word stays before the next flips in. Default `FLIP_INTERVAL`. */
  interval?: number;
  /** Stop on the current word. Wire this to a visible Pause button (WCAG 2.2.2). */
  paused?: boolean;
  /** Text for screen readers. Defaults to the words joined with ", ". */
  srLabel?: string;
  /** Where shorter words sit inside the width reserved for the widest. Default `start`. */
  align?: "start" | "center" | "end";
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

/** `true` unless the tab is hidden. SSR assumes visible. */
function usePageVisible() {
  return useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState !== "hidden",
    () => true,
  );
}

const staggerDelay = (i: number, step: number) => Math.min(i * step, STAGGER_CAP);

const wordVariants: Variants = {
  enter: { opacity: 0, y: `${FLIP_TRAVEL}%`, filter: "blur(0px)" },
  center: (i: number) => ({
    opacity: 1,
    y: "0%",
    filter: "blur(0px)",
    transition: { duration: dur.slow, ease: ease.out, delay: staggerDelay(i, stagger.base) },
  }),
  exit: (i: number) => ({
    opacity: 0,
    y: `-${FLIP_TRAVEL}%`,
    filter: `blur(${distance.crossfadeBlur}px)`,
    transition: {
      duration: exitDur(dur.slow),
      ease: ease.out,
      delay: staggerDelay(i, stagger.tight),
    },
  }),
};

const alignClass = {
  start: "justify-items-start",
  center: "justify-items-center",
  end: "justify-items-end",
} as const;

/**
 * A word that turns over to the next in a list, without changing the width of
 * the line it sits in. Screen readers get the whole list once.
 */
export function FlipText({
  words,
  interval = FLIP_INTERVAL,
  paused = false,
  srLabel,
  align = "start",
  className,
  onPointerEnter,
  onPointerLeave,
  ...rest
}: FlipTextProps) {
  const { reduced, canHover } = useMotionPreference();
  const rootRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(rootRef);
  const pageVisible = usePageVisible();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [step, setStep] = useState(0);

  const count = words.length;
  const index = count > 0 ? step % count : 0;
  const running =
    !reduced && !paused && !hovered && !focused && inView && pageVisible && count > 1;

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setStep((s) => (s + 1) % count), interval);
    return () => window.clearTimeout(id);
  }, [running, interval, step, count]);

  // Pause while focus is inside us or inside the control we sit in (e.g. a CTA link).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const target = root.parentElement?.closest<HTMLElement>(FOCUSABLE_ANCESTOR) ?? root;
    const onFocusIn = () => setFocused(true);
    const onFocusOut = (event: FocusEvent) => {
      if (!target.contains(event.relatedTarget as Node | null)) setFocused(false);
    };
    target.addEventListener("focusin", onFocusIn);
    target.addEventListener("focusout", onFocusOut);
    return () => {
      target.removeEventListener("focusin", onFocusIn);
      target.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  const word = reduced ? words[0] : words[index];
  const label = srLabel ?? words.join(", ");

  return (
    <span
      ref={rootRef}
      className={cn("relative inline-block", className)}
      data-flip-running={running ? "" : undefined}
      onPointerEnter={(event) => {
        if (canHover) setHovered(true);
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        setHovered(false);
        onPointerLeave?.(event);
      }}
      {...rest}
    >
      <span className="sr-only">{label}</span>
      <span
        aria-hidden
        data-flip-visual=""
        data-flip-current={word}
        className={cn("inline-grid whitespace-nowrap", alignClass[align])}
      >
        {words.map((w, i) => (
          <span key={i} data-flip-sizer="" className="invisible col-start-1 row-start-1">
            {w}
          </span>
        ))}
        <AnimatePresence initial={false}>
          {word === undefined ? null : reduced ? (
            <motion.span
              key={`static:${word}`}
              data-flip-word=""
              className="col-start-1 row-start-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: dur.fast, ease: ease.out }}
            >
              {word}
            </motion.span>
          ) : (
            <motion.span
              key={`${index}:${word}`}
              data-flip-word=""
              className="col-start-1 row-start-1"
              initial="enter"
              animate="center"
              exit="exit"
            >
              {word.split(/\s+/).map((token, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <motion.span className="inline-block" custom={i} variants={wordVariants}>
                    {token}
                  </motion.span>
                </Fragment>
              ))}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </span>
  );
}
