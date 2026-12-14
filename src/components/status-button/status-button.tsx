"use client";

import { AnimatePresence, motion, useAnimate } from "motion/react";
import { useEffect, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Spinner } from "@/components/button";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, scale, travel } from "@/lib/motion/tokens";

export type ButtonStatus = "idle" | "loading" | "success" | "error";

export interface StatusButtonProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Current state (you drive it). */
  status: ButtonStatus;
  /** Label for each state. Only `idle` is required. */
  labels: { idle: ReactNode; loading?: ReactNode; success?: ReactNode; error?: ReactNode };
}

const Tick = ({ reduced }: { reduced: boolean }) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
    <motion.path
      d="m3.5 8.5 3 3 6-7"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={reduced ? { opacity: 0 } : { pathLength: 0 }}
      animate={reduced ? { opacity: 1 } : { pathLength: 1 }}
      transition={{ duration: dur.base, ease: ease.out, delay: reduced ? 0 : dur.instant }}
    />
  </svg>
);

const Cross = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
    <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/**
 * One button that tells the whole story of an action: idle → loading →
 * success or error. Each state's label rolls up into place, the width is
 * reserved for the longest label so nothing shifts, success draws a tick
 * and error shakes once.
 */
export function StatusButton({ status, labels, className, disabled, onClick, type = "button", ...rest }: StatusButtonProps) {
  const { reduced } = useMotionPreference();
  const [scope, animate] = useAnimate<HTMLButtonElement>();
  const busy = status === "loading";

  useEffect(() => {
    if (status !== "error" || reduced || !scope.current) return;
    const d = distance.shake;
    const controls = animate(scope.current, { x: [0, -d, d, -d * 0.6, d * 0.6, 0] }, { duration: dur.slow, ease: ease.out });
    return () => controls.stop();
  }, [status, reduced, animate, scope]);

  const content = (s: ButtonStatus) => (
    <span className="inline-flex items-center gap-2">
      {s === "loading" && <Spinner spinning={!reduced} />}
      {s === "success" && <Tick reduced={reduced} />}
      {s === "error" && <Cross />}
      {labels[s] ?? labels.idle}
    </span>
  );

  const rise = `${travel.lineIn * 100}%`;
  const fall = `-${travel.lineOut * 100}%`;
  const blur = `blur(${distance.crossfadeBlur}px)`;

  return (
    <>
    <button
      ref={scope}
      type={type}
      disabled={disabled}
      aria-disabled={busy || undefined}
      aria-busy={busy || undefined}
      data-status={status}
      onClick={(event) => {
        if (busy) return event.preventDefault();
        onClick?.(event);
      }}
      className={cn(
        "relative inline-grid h-11 cursor-pointer place-items-center overflow-hidden rounded-full px-6 text-sm font-medium whitespace-nowrap outline-none select-none",
        "transition-[background-color,color] duration-(--su-dur-base) ease-su-standard",
        status === "success" ? "bg-su-accent text-su-accent-fg" : "bg-su-fg text-su-bg",
        "shadow-su-sm focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
        "disabled:cursor-not-allowed disabled:opacity-40 aria-busy:cursor-progress",
        className,
      )}
      {...rest}
    >
      {/* Reserve the widest state so the button never changes width. */}
      {(["idle", "loading", "success", "error"] as const).map((s) => (
        <span key={s} aria-hidden className="invisible col-start-1 row-start-1">
          {content(s)}
        </span>
      ))}
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={status}
          data-status-label={status}
          className="col-start-1 row-start-1"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: rise, scale: scale.enter, filter: blur }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: { duration: reduced ? dur.fast : dur.base, ease: ease.out } }}
          exit={reduced ? { opacity: 0, transition: { duration: exitDur(dur.fast) } } : { opacity: 0, y: fall, filter: blur, transition: { duration: exitDur(dur.base), ease: ease.out } }}
        >
          {content(status)}
        </motion.span>
      </AnimatePresence>
    </button>
    {/* Outside the button so announcements don't become part of its name. */}
    <span role="status" className="sr-only">
      {status === "idle" ? "" : (labels[status] ?? "")}
    </span>
    </>
  );
}
