"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, spring } from "@/lib/motion/tokens";

export interface StepperProps extends Omit<ComponentPropsWithoutRef<"ol">, "children"> {
  /** Step names, in order. */
  steps: string[];
  /** Index of the current step. `steps.length` means everything is complete. */
  current: number;
  /** Lets users jump back to a completed step. Omit for a display-only stepper. */
  onStepClick?: (index: number) => void;
}

/**
 * Progress through a multi-step flow. Completing a step draws its tick, then
 * the connector fills toward the next step on the same spring; going back
 * empties it. Completed steps can be revisited when `onStepClick` is set.
 */
export function Stepper({ steps, current, onStepClick, className, ...rest }: StepperProps) {
  const { reduced } = useMotionPreference();
  const fill = reduced ? { duration: 0 } : spring.layout;

  return (
    <ol className={cn("flex w-full items-start", className)} {...rest}>
      {steps.map((name, i) => {
        const done = i < current;
        const isCurrent = i === current;
        const last = i === steps.length - 1;
        const clickable = done && onStepClick !== undefined;
        const Dot = clickable ? "button" : "span";
        return (
          <li
            key={name}
            aria-current={isCurrent ? "step" : undefined}
            data-state={done ? "complete" : isCurrent ? "current" : "upcoming"}
            className={cn("relative flex flex-col items-center gap-2", last ? "flex-none" : "flex-1")}
          >
            {!last && (
              <span aria-hidden className="absolute top-4 left-[calc(50%+1.25rem)] right-[calc(-50%+1.25rem)] h-px bg-su-border rtl:right-[calc(50%+1.25rem)] rtl:left-[calc(-50%+1.25rem)]">
                <motion.span
                  data-stepper-fill=""
                  className="absolute inset-0 origin-left bg-su-fg rtl:origin-right"
                  initial={false}
                  animate={{ scaleX: done ? 1 : 0 }}
                  transition={fill}
                />
              </span>
            )}
            <Dot
              {...(clickable ? { type: "button" as const, "aria-label": `Go back to ${name}`, onClick: () => onStepClick(i) } : {})}
              className={cn(
                "relative grid size-8 place-items-center rounded-full border text-xs font-medium tabular-nums",
                "transition-[background-color,border-color,color] duration-(--su-dur-fast) ease-su-standard",
                done && "border-su-fg bg-su-fg text-su-bg",
                isCurrent && "border-su-fg bg-su-surface text-su-fg",
                !done && !isCurrent && "border-su-border bg-su-surface text-su-muted",
                clickable &&
                  "cursor-pointer outline-none before:absolute before:-inset-1.5 before:content-[''] focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
              )}
            >
              <AnimatePresence initial={false} mode="popLayout">
                {done ? (
                  <motion.svg
                    key="tick"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden
                    className="size-3.5"
                    exit={{ opacity: 0, transition: { duration: dur.fast } }}
                  >
                    <motion.path
                      d="m3.5 8.5 3 3 6-7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={reduced ? { opacity: 0 } : { pathLength: 0 }}
                      animate={reduced ? { opacity: 1 } : { pathLength: 1 }}
                      transition={{ duration: reduced ? dur.fast : dur.base, ease: ease.out }}
                    />
                  </motion.svg>
                ) : (
                  <motion.span
                    key="number"
                    aria-hidden
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: dur.fast, ease: ease.out }}
                  >
                    {i + 1}
                  </motion.span>
                )}
              </AnimatePresence>
            </Dot>
            <span className={cn("max-w-28 text-center text-xs", isCurrent || done ? "text-su-fg" : "text-su-muted")}>
              {name}
              <span className="sr-only">{done ? " (completed)" : isCurrent ? " (current)" : ""}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
