"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ComponentPropsWithoutRef, MouseEvent } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, scale } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export type CheckedState = boolean | "indeterminate";

export interface CheckboxProps
  extends Omit<
    ComponentPropsWithoutRef<"button">,
    | "role"
    | "type"
    | "checked"
    | "defaultChecked"
    | "value"
    | "defaultValue"
    | "onChange"
    | "onDrag"
    | "onDragStart"
    | "onDragEnd"
    | "onAnimationStart"
  > {
  /** Checked state (controlled). `"indeterminate"` shows a dash (`aria-checked="mixed"`). */
  checked?: CheckedState;
  /** Initial state when uncontrolled. */
  defaultChecked?: CheckedState;
  /** Called with the new state. Clicking an indeterminate box checks it. */
  onCheckedChange?: (checked: boolean) => void;
}

const CHECK = "M4.5 10.5 8.25 14 15.5 6.5";
const DASH = "M5.5 10h9";

/**
 * A checkbox whose mark draws itself along its own stroke. Checking draws at
 * `dur.base`; unchecking retracts faster, so the box answers immediately.
 */
export function Checkbox({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  className,
  onClick,
  ...rest
}: CheckboxProps) {
  const [state, setState] = useControllableState<CheckedState>({
    value: checkedProp,
    defaultValue: defaultChecked,
    onChange: onCheckedChange as ((next: CheckedState) => void) | undefined,
  });
  const { reduced } = useMotionPreference();
  const on = state !== false;

  const draw = reduced
    ? { duration: dur.fast, ease: ease.out }
    : { duration: dur.base, ease: ease.out };
  const retract = { duration: exitDur(dur.fast), ease: ease.out };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    setState(state !== true);
  };

  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={state === "indeterminate" ? "mixed" : state}
      data-state={state === "indeterminate" ? "indeterminate" : state ? "checked" : "unchecked"}
      disabled={disabled}
      onClick={handleClick}
      whileTap={reduced || disabled ? undefined : { scale: scale.press }}
      transition={{ duration: dur.instant, ease: ease.out }}
      className={cn(
        "relative inline-grid size-5 shrink-0 cursor-pointer place-items-center rounded-[calc(var(--su-radius-sm)-2px)] border outline-none",
        // 44px hit area around the 20px box.
        "before:absolute before:-inset-3 before:content-['']",
        "transition-[background-color,border-color] duration-(--su-dur-fast) ease-su-standard",
        on
          ? "border-su-accent bg-su-accent text-su-accent-fg"
          : "border-[color-mix(in_oklch,var(--su-fg)_28%,transparent)] bg-su-surface text-transparent",
        "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className,
      )}
      {...rest}
    >
      <svg viewBox="0 0 20 20" fill="none" aria-hidden className="size-4 overflow-visible text-su-accent-fg">
        <AnimatePresence initial={false}>
          {on && (
            <motion.path
              key={state === "indeterminate" ? "dash" : "check"}
              data-checkbox-mark={state === "indeterminate" ? "dash" : "check"}
              d={state === "indeterminate" ? DASH : CHECK}
              stroke="currentColor"
              strokeWidth={2.25}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduced ? { opacity: 0 } : { pathLength: 0, opacity: 1 }}
              animate={reduced ? { opacity: 1, transition: draw } : { pathLength: 1, opacity: 1, transition: draw }}
              exit={reduced ? { opacity: 0, transition: retract } : { pathLength: 0, transition: retract }}
            />
          )}
        </AnimatePresence>
      </svg>
    </motion.button>
  );
}
