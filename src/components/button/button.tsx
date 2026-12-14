"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ComponentPropsWithoutRef, ReactNode, Ref } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, scale } from "@/lib/motion/tokens";

export type ButtonVariant = "primary" | "accent" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends Omit<
    ComponentPropsWithoutRef<"button">,
    "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
  > {
  /** Visual weight. `primary` (default) is ink on paper; `accent` uses the one accent colour. */
  variant?: ButtonVariant;
  /** `sm` is drawn 36px tall but keeps a 44px hit area; `md` 44px; `lg` 52px. */
  size?: ButtonSize;
  /**
   * Shows a spinner and blocks activation while keeping focus and width.
   * The spinner replaces `icon` when there is one, otherwise it covers the label.
   */
  loading?: boolean;
  /** Text announced while loading. Defaults to "Loading". */
  loadingLabel?: string;
  /** Leading icon, decorative (give the button a text label). */
  icon?: ReactNode;
  /** Trailing icon, decorative. Nudges forward (toward the reading direction) on hover. */
  iconEnd?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-su-fg text-su-bg shadow-su-sm pointer-fine:hover:opacity-90",
  accent: "bg-su-accent text-su-accent-fg shadow-su-sm pointer-fine:hover:opacity-90",
  secondary:
    "border border-su-border bg-su-surface text-su-fg shadow-su-sm pointer-fine:hover:bg-[color-mix(in_oklch,var(--su-surface),var(--su-fg)_4%)]",
  ghost: "text-su-fg pointer-fine:hover:bg-su-border",
};

const SIZES: Record<ButtonSize, string> = {
  // 36px drawn, 44px hit area via the pseudo-element.
  sm: "h-9 gap-1.5 px-3.5 text-sm before:absolute before:-inset-y-1 before:inset-x-0 before:content-['']",
  md: "h-11 gap-2 px-5 text-sm",
  lg: "h-13 gap-2.5 px-6 text-base",
};

/** A small indeterminate spinner that inherits the text colour. Decorative. */
export function Spinner({ className, spinning = true }: { className?: string; spinning?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      data-spinner=""
      className={cn("size-4", spinning && "animate-[su-spin_var(--su-dur-spin)_linear_infinite]", className)}
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
      <path d="M14.25 8A6.25 6.25 0 0 0 8 1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The library's base button. Presses in for `dur.instant`, never changes width
 * while loading, and stays focusable (aria-disabled) so keyboard users don't
 * lose their place when it goes busy.
 */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingLabel = "Loading",
  icon,
  iconEnd,
  disabled,
  className,
  children,
  onClick,
  type = "button",
  ref,
  ...rest
}: ButtonProps) {
  const { reduced } = useMotionPreference();
  const inactive = disabled || loading;
  const fade = { duration: reduced ? dur.fast : dur.base, ease: ease.out };
  const fadeOut = { duration: exitDur(fade.duration), ease: ease.out };
  const enterScale = reduced ? 1 : scale.enter;
  const hasIcon = icon !== undefined;

  return (
    <>
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      data-variant={variant}
      data-loading={loading ? "" : undefined}
      onClick={(event) => {
        if (loading) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      whileTap={reduced || inactive ? undefined : { scale: scale.press }}
      transition={{ duration: dur.instant, ease: ease.out }}
      className={cn(
        "group/button relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-medium whitespace-nowrap select-none",
        "outline-none transition-[background-color,opacity,color] duration-(--su-dur-fast) ease-su-standard",
        "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
        "disabled:cursor-not-allowed disabled:opacity-40 aria-busy:cursor-progress",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {hasIcon && (
        <span className="inline-grid size-4 shrink-0 place-items-center [&>*]:col-start-1 [&>*]:row-start-1" aria-hidden>
          <AnimatePresence initial={false}>
            {loading ? (
              <motion.span
                key="spinner"
                className="grid place-items-center"
                initial={{ opacity: 0, scale: enterScale }}
                animate={{ opacity: 1, scale: 1, transition: fade }}
                exit={{ opacity: 0, scale: enterScale, transition: fadeOut }}
              >
                <Spinner spinning={!reduced} />
              </motion.span>
            ) : (
              <motion.span
                key="icon"
                className="grid size-4 place-items-center [&_svg]:size-4"
                initial={{ opacity: 0, scale: enterScale }}
                animate={{ opacity: 1, scale: 1, transition: fade }}
                exit={{ opacity: 0, scale: enterScale, transition: fadeOut }}
              >
                {icon}
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      )}

      {/* The label keeps its box while the spinner covers it, so the width never changes. */}
      <motion.span
        className="inline-flex items-center"
        animate={{ opacity: loading && !hasIcon ? 0 : 1 }}
        transition={loading ? fadeOut : fade}
      >
        {children}
      </motion.span>

      {iconEnd !== undefined && (
        <span
          aria-hidden
          className={cn(
            "inline-grid size-4 shrink-0 place-items-center [&_svg]:size-4",
            !reduced &&
              "transition-transform duration-(--su-dur-fast) ease-su-out pointer-fine:group-hover/button:translate-x-[var(--su-nudge)] rtl:pointer-fine:group-hover/button:-translate-x-[var(--su-nudge)]",
          )}
        >
          {iconEnd}
        </span>
      )}

      <AnimatePresence initial={false}>
        {loading && !hasIcon && (
          <motion.span
            key="cover"
            aria-hidden
            className="absolute inset-0 grid place-items-center"
            initial={{ opacity: 0, scale: enterScale }}
            animate={{ opacity: 1, scale: 1, transition: fade }}
            exit={{ opacity: 0, scale: enterScale, transition: fadeOut }}
          >
            <Spinner spinning={!reduced} />
          </motion.span>
        )}
      </AnimatePresence>

    </motion.button>
    {/* Outside the button so the announcement doesn't become part of its name. */}
    <span role="status" className="sr-only">
      {loading ? loadingLabel : ""}
    </span>
    </>
  );
}
