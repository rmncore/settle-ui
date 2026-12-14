"use client";

import { motion } from "motion/react";
import { useRef, useState, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, scale, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface ExpandingSearchProps
  extends Omit<ComponentPropsWithoutRef<"form">, "onSubmit" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Query (controlled). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called on Enter with the trimmed query. */
  onSearch?: (query: string) => void;
  /** Field name and placeholder. Default "Search". */
  label?: string;
  /** Open width in px. Default 260. */
  width?: number;
}

/** Collapsed size: one 44px round button. */
const CLOSED = 44;

/**
 * A search icon that opens into a field. The field's box keeps its full width
 * the whole time; the surface is clipped to a circle when closed and unclips
 * on a spring, so nothing around it moves. Escape or blurring an empty field
 * folds it back.
 */
export function ExpandingSearch({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSearch,
  label = "Search",
  width = 260,
  className,
  ...rest
}: ExpandingSearchProps) {
  const [value, setValue] = useControllableState({ value: valueProp, defaultValue, onChange: onValueChange });
  const [open, setOpen] = useState(value !== "");
  const { reduced } = useMotionPreference();
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const clip = open ? "inset(0px 0px 0px 0px round 9999px)" : `inset(0px ${width - CLOSED}px 0px 0px round 9999px)`;
  const t = reduced ? { duration: 0 } : spring.snappy;

  return (
    <motion.form
      role="search"
      data-state={open ? "open" : "closed"}
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSearch?.(value.trim());
      }}
      style={{ width }}
      className={cn("relative h-11 rtl:-scale-x-100", className)}
      {...rest}
    >
      <motion.div
        aria-hidden
        className="absolute inset-0 rounded-full border border-su-border bg-su-surface shadow-su-sm"
        initial={false}
        animate={reduced ? { opacity: open ? 1 : 0, clipPath: "inset(0px 0px 0px 0px round 9999px)" } : { clipPath: clip }}
        transition={t}
      />
      <motion.input
        ref={inputRef}
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open || undefined}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            setValue("");
            setOpen(false);
            buttonRef.current?.focus();
          }
        }}
        onBlur={() => value === "" && setOpen(false)}
        initial={false}
        animate={{ opacity: open ? 1 : 0, x: open || reduced ? 0 : -8 }}
        transition={{ duration: dur.fast, ease: ease.out, delay: open && !reduced ? dur.instant : 0 }}
        style={{ pointerEvents: open ? "auto" : "none" }}
        className="absolute inset-y-0 start-11 end-3 bg-transparent text-sm outline-none placeholder:text-su-muted rtl:-scale-x-100 [&::-webkit-search-cancel-button]:hidden"
      />
      <motion.button
        ref={buttonRef}
        type="button"
        aria-label={open ? `Close ${label.toLowerCase()}` : label}
        aria-expanded={open}
        onClick={() => {
          if (open) {
            setValue("");
            setOpen(false);
          } else {
            setOpen(true);
            requestAnimationFrame(() => inputRef.current?.focus());
          }
        }}
        whileTap={reduced ? undefined : { scale: scale.press }}
        transition={{ duration: dur.instant, ease: ease.out }}
        className="absolute start-0 top-0 grid size-11 cursor-pointer place-items-center rounded-full text-su-fg outline-none focus-visible:ring-2 focus-visible:ring-su-accent"
      >
        <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </motion.button>
    </motion.form>
  );
}
