"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ComponentPropsWithoutRef, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur } from "@/lib/motion/tokens";

export interface TextFieldProps extends Omit<ComponentPropsWithoutRef<"input">, "size"> {
  /** Visible label. */
  label: ReactNode;
  /** Help text under the field. Replaced by `error` while there is one. */
  description?: ReactNode;
  /** Error message. Marks the field invalid and is announced. */
  error?: ReactNode;
  /** Something at the end of the field, e.g. a unit or a show-password button. */
  trailing?: ReactNode;
  /** Class for the outer wrapper (`className` goes on the input). */
  rootClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

/** Starting scale of the focus ring: slightly large, so it settles onto the field. */
const RING_FROM = 1.04;

/**
 * A labelled text input whose focus ring settles onto the field instead of
 * appearing, and whose message swaps between help and error without moving
 * anything below it (the line is reserved).
 */
export function TextField({
  label,
  description,
  error,
  trailing,
  id: idProp,
  rootClassName,
  className,
  disabled,
  onFocus,
  onBlur,
  ref,
  ...rest
}: TextFieldProps) {
  const { reduced } = useMotionPreference();
  const autoId = useId();
  const id = idProp ?? autoId;
  const messageId = `${id}-message`;
  const [focused, setFocused] = useState(false);
  const invalid = error !== undefined && error !== null && error !== false && error !== "";
  const message = invalid ? error : description;

  return (
    <div className={cn("flex w-full flex-col gap-1.5", rootClassName)}>
      <label htmlFor={id} className={cn("text-sm font-medium", disabled && "opacity-40")}>
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={message ? messageId : undefined}
          onFocus={(event) => {
            onFocus?.(event);
            setFocused(true);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            setFocused(false);
          }}
          className={cn(
            "peer min-h-11 w-full rounded-su-md border bg-su-surface px-3.5 text-sm shadow-su-sm outline-none placeholder:text-su-muted",
            "transition-colors duration-(--su-dur-fast) ease-su-standard",
            invalid ? "border-[color-mix(in_oklch,var(--su-fg)_55%,transparent)]" : "border-su-border",
            trailing !== undefined && "pe-12",
            "disabled:cursor-not-allowed disabled:opacity-40",
            className,
          )}
          {...rest}
        />
        <AnimatePresence>
          {focused && (
            <motion.span
              aria-hidden
              data-text-field-ring=""
              className="pointer-events-none absolute -inset-[3px] rounded-[calc(var(--su-radius-md)+3px)] border-2 border-su-accent"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: RING_FROM }}
              animate={{ opacity: 1, scale: 1, transition: { duration: dur.fast, ease: ease.out } }}
              exit={{ opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
            />
          )}
        </AnimatePresence>
        {trailing !== undefined && (
          <span className="absolute inset-y-0 end-0 flex items-center pe-1.5 text-sm text-su-muted">{trailing}</span>
        )}
      </div>
      {/* One reserved line: swapping help ↔ error never moves what's below. */}
      <div className="relative min-h-5 text-xs">
        <AnimatePresence initial={false} mode="popLayout">
          {message && (
            <motion.p
              key={invalid ? "error" : "description"}
              id={messageId}
              role={invalid ? "alert" : undefined}
              data-text-field-message={invalid ? "error" : "description"}
              className={invalid ? "font-medium text-su-fg" : "text-su-muted"}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: -distance.charRise }}
              animate={{ opacity: 1, y: 0, transition: { duration: dur.fast, ease: ease.out } }}
              exit={{ opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
            >
              {message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
