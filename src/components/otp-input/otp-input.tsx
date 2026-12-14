"use client";

import { LayoutGroup, motion, useAnimate } from "motion/react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface OtpInputProps
  extends Omit<
    ComponentPropsWithoutRef<"input">,
    "value" | "defaultValue" | "onChange" | "maxLength" | "type" | "size" | "pattern"
  > {
  /** Number of characters. Default 6. */
  length?: number;
  /** The code (controlled). */
  value?: string;
  /** Initial code when uncontrolled. */
  defaultValue?: string;
  /** Called with the filtered code on every change. */
  onValueChange?: (value: string) => void;
  /** Called once each time the code reaches `length`. */
  onComplete?: (value: string) => void;
  /** `numeric` (default) keeps digits only; `alphanumeric` keeps A–Z and 0–9, upper-cased. */
  mode?: "numeric" | "alphanumeric";
  /** Marks the code as wrong: boxes turn to the error style and shake once. */
  invalid?: boolean;
  /** Insert a visual gap after this many boxes (e.g. 3 for "123 456"). */
  groupSize?: number;
}

function filter(raw: string, mode: "numeric" | "alphanumeric", length: number) {
  const cleaned = mode === "numeric" ? raw.replace(/\D/g, "") : raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return cleaned.slice(0, length);
}

/**
 * One-time-code entry drawn as separate boxes over a single real input, so
 * paste, autofill (`autocomplete="one-time-code"`), mobile keyboards and
 * screen readers all work natively. One focus surface glides between boxes.
 */
export function OtpInput({
  length = 6,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onComplete,
  mode = "numeric",
  invalid = false,
  groupSize,
  className,
  disabled,
  onFocus,
  onBlur,
  onSelect,
  ...rest
}: OtpInputProps) {
  const [value, setValue] = useControllableState({
    value: valueProp === undefined ? undefined : filter(valueProp, mode, length),
    defaultValue: filter(defaultValue, mode, length),
    onChange: onValueChange,
  });
  const { reduced } = useMotionPreference();
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const groupId = useId();

  // Shake once each time the code becomes invalid.
  useEffect(() => {
    if (!invalid || reduced || !scope.current) return;
    const d = distance.shake;
    const controls = animate(
      scope.current,
      { x: [0, -d, d, -d * 0.6, d * 0.6, 0] },
      { duration: dur.slow, ease: ease.out },
    );
    return () => controls.stop();
  }, [invalid, reduced, animate, scope]);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const keepCaretAtEnd = (el: HTMLInputElement) => {
    const end = el.value.length;
    if (el.selectionStart !== end || el.selectionEnd !== end) el.setSelectionRange(end, end);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = filter(event.target.value, mode, length);
    if (next === value) return;
    setValue(next);
    if (next.length === length && value.length !== length) onCompleteRef.current?.(next);
  };

  const active = Math.min(value.length, length - 1);
  const chars = Array.from({ length }, (_, i) => value[i] ?? "");
  const enter = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: dur.fast, ease: ease.out } }
    : {
        initial: { opacity: 0, y: distance.charRise },
        animate: { opacity: 1, y: 0 },
        transition: { duration: dur.fast, ease: ease.out },
      };

  return (
    <div
      ref={scope}
      data-invalid={invalid ? "" : undefined}
      className={cn("relative inline-flex", className)}
    >
      <LayoutGroup id={groupId}>
        <div aria-hidden className="flex items-center gap-2">
          {chars.map((char, i) => {
            const isActive = focused && i === active && !disabled;
            return (
              <div key={i} className="contents">
                {groupSize !== undefined && i > 0 && i % groupSize === 0 && (
                  <span className="mx-1 h-px w-3 bg-su-muted/50" />
                )}
                <div
                  data-otp-box=""
                  data-filled={char ? "" : undefined}
                  className={cn(
                    "relative grid h-14 w-11 place-items-center rounded-su-md border bg-su-surface text-2xl font-medium tabular-nums",
                    "transition-colors duration-(--su-dur-fast) ease-su-standard",
                    invalid ? "border-[color-mix(in_oklch,var(--su-fg)_55%,transparent)]" : "border-su-border",
                    disabled && "opacity-40",
                  )}
                >
                  {char && (
                    <motion.span key={`${i}-${char}`} {...enter}>
                      {char}
                    </motion.span>
                  )}
                  {isActive && !char && !reduced && (
                    <span className="absolute h-6 w-px animate-[su-caret_var(--su-dur-caret)_linear_infinite] bg-su-fg" />
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="su-otp-focus"
                      data-otp-focus=""
                      className="pointer-events-none absolute -inset-px rounded-su-md ring-2 ring-su-accent"
                      transition={reduced ? { duration: 0 } : spring.snappy}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </LayoutGroup>

      <input
        ref={inputRef}
        type="text"
        inputMode={mode === "numeric" ? "numeric" : "text"}
        autoComplete="one-time-code"
        autoCapitalize={mode === "alphanumeric" ? "characters" : "off"}
        autoCorrect="off"
        spellCheck={false}
        // No maxLength: it would cut a pasted "482-913" before the separator is filtered out.
        value={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={handleChange}
        onFocus={(event) => {
          onFocus?.(event);
          setFocused(true);
          keepCaretAtEnd(event.currentTarget);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setFocused(false);
        }}
        onSelect={(event) => {
          onSelect?.(event);
          keepCaretAtEnd(event.currentTarget);
        }}
        data-otp-input=""
        className="absolute inset-0 h-full w-full cursor-text appearance-none bg-transparent text-transparent caret-transparent opacity-0 outline-none selection:bg-transparent disabled:cursor-not-allowed"
        {...rest}
      />
    </div>
  );
}
