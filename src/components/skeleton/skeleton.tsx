"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur } from "@/lib/motion/tokens";

export type SkeletonBlockProps = ComponentPropsWithoutRef<"div">;

/**
 * A placeholder shape. Size it with utilities (`h-4 w-32`, `size-10 rounded-full`).
 * A soft band of light sweeps across it while motion is allowed.
 */
function Block({ className, ...rest }: SkeletonBlockProps) {
  const { reduced } = useMotionPreference();
  return (
    <div
      aria-hidden
      data-skeleton-block=""
      className={cn(
        "relative isolate overflow-hidden rounded-su-sm bg-[color-mix(in_oklch,var(--su-fg)_7%,transparent)]",
        className,
      )}
      {...rest}
    >
      {!reduced && (
        <span
          data-skeleton-sweep=""
          className="absolute inset-0 animate-[su-sweep_var(--su-dur-sweep)_linear_infinite] bg-linear-to-r from-transparent via-[color-mix(in_oklch,var(--su-fg)_6%,transparent)] to-transparent"
        />
      )}
    </div>
  );
}

export interface SkeletonRevealProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** While `true`, the placeholder shows and the region is `aria-busy`. */
  loading: boolean;
  /** The placeholder, usually built from `Skeleton.Block`s shaped like the content. */
  fallback: ReactNode;
  /** Announced while loading. Default "Loading". */
  loadingLabel?: string;
  /** The real content. Rendered only once `loading` is false. */
  children: ReactNode;
}

/**
 * Swaps a placeholder for content in the same cell: the placeholder blurs out
 * as the content fades in over it, so the hand-off has no gap and no jump when
 * the two are shaped alike.
 */
function Reveal({ loading, fallback, loadingLabel = "Loading", className, children, ...rest }: SkeletonRevealProps) {
  const { reduced } = useMotionPreference();
  const blur = `blur(${distance.crossfadeBlur}px)`;
  const enter = { duration: reduced ? dur.fast : dur.base, ease: ease.out };
  const leave = { duration: exitDur(enter.duration), ease: ease.out };

  return (
    <div aria-busy={loading} className={cn("grid", className)} {...rest}>
      <span role="status" className="sr-only">
        {loading ? loadingLabel : ""}
      </span>
      <AnimatePresence initial={false}>
        {loading ? (
          <motion.div
            key="fallback"
            data-skeleton-fallback=""
            className="col-start-1 row-start-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: enter }}
            exit={reduced ? { opacity: 0, transition: leave } : { opacity: 0, filter: blur, transition: leave }}
          >
            {fallback}
          </motion.div>
        ) : (
          <motion.div
            key="content"
            data-skeleton-content=""
            className="col-start-1 row-start-1"
            initial={reduced ? { opacity: 0 } : { opacity: 0, filter: blur }}
            animate={reduced ? { opacity: 1, transition: enter } : { opacity: 1, filter: "blur(0px)", transition: enter }}
            exit={{ opacity: 0, transition: leave }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Loading placeholders and the hand-off from placeholder to content. */
export const Skeleton = { Block, Reveal };
