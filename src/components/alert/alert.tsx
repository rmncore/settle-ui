"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, scale } from "@/lib/motion/tokens";

export type AlertTone = "info" | "success" | "warning" | "error";

export interface AlertProps
  extends Omit<ComponentPropsWithoutRef<"div">, "title" | "role" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Sets the icon and urgency. `warning`/`error` interrupt screen readers; the others wait. */
  tone?: AlertTone;
  /** First line, in medium weight. */
  title: ReactNode;
  /** Supporting text. */
  children?: ReactNode;
  /** Buttons or links at the end. */
  action?: ReactNode;
  /** Adds a dismiss button; called after the alert has left. */
  onDismiss?: () => void;
  /** Name of the dismiss button. Default "Dismiss". */
  dismissLabel?: string;
}

const ICONS: Record<AlertTone, ReactNode> = {
  info: <path d="M8 7.25v3.5M8 5.1v.01M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0Z" />,
  success: <path d="m5.5 8.25 1.75 1.75 3.25-3.75M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0Z" />,
  warning: <path d="M8 6.25v2.75M8 11v.01M6.85 2.6 1.9 11.2A1.33 1.33 0 0 0 3.05 13.2h9.9a1.33 1.33 0 0 0 1.15-2L9.15 2.6a1.33 1.33 0 0 0-2.3 0Z" />,
  error: <path d="M8 4.75v4M8 11v.01M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0Z" />,
};

/**
 * An inline message. Calm by default: one surface, a monochrome icon, the
 * accent only for success. Dismissing fades and settles it out before it
 * leaves the layout.
 */
export function Alert({ tone = "info", title, children, action, onDismiss, dismissLabel = "Dismiss", className, ...rest }: AlertProps) {
  const { reduced } = useMotionPreference();
  const [open, setOpen] = useState(true);
  const urgent = tone === "warning" || tone === "error";

  return (
    <AnimatePresence initial={false} onExitComplete={onDismiss}>
      {open && (
        <motion.div
          role={urgent ? "alert" : "status"}
          data-tone={tone}
          exit={reduced ? { opacity: 0, transition: { duration: exitDur(dur.fast) } } : { opacity: 0, scale: scale.enter, transition: { duration: exitDur(dur.base), ease: ease.out } }}
          className={cn(
            "flex w-full items-start gap-3 rounded-su-lg border bg-su-surface p-4 text-sm",
            urgent ? "border-[color-mix(in_oklch,var(--su-fg)_30%,transparent)]" : "border-su-border",
            className,
          )}
          {...rest}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className={cn("mt-px size-4 shrink-0", tone === "success" ? "text-su-accent" : "text-su-fg")}
          >
            {ICONS[tone]}
          </svg>
          <div className="min-w-0 flex-1">
            <p className="font-medium">{title}</p>
            {children && <div className="mt-1 text-su-muted">{children}</div>}
            {action && <div className="mt-3 flex flex-wrap gap-2">{action}</div>}
          </div>
          {onDismiss && (
            <button
              type="button"
              aria-label={dismissLabel}
              onClick={() => setOpen(false)}
              className="relative -my-1 -me-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-su-muted outline-none before:absolute before:-inset-1.5 before:content-[''] pointer-fine:hover:bg-su-border pointer-fine:hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5">
                <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
