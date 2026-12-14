"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/use-hydrated";
import { useModalLayer } from "@/lib/use-modal-layer";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, scale } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface DialogProps {
  /** Open (controlled). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the dialog; rendered as given, wired with `onClick`. Usually a Button. */
  trigger?: (props: { onClick: () => void; "aria-haspopup": "dialog"; "aria-expanded": boolean }) => ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons at the bottom, end-aligned. Receives `close`. */
  actions?: (close: () => void) => ReactNode;
  /** Width class for the panel. Default `max-w-md`. */
  className?: string;
  /** `alertdialog` for confirmations that need an answer (no scrim dismiss). */
  role?: "dialog" | "alertdialog";
}

/**
 * A centred modal that settles in from a hair smaller, over a scrim. Quiet
 * enough for constant use, firm enough to feel solid: no bounce.
 */
export function Dialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  actions,
  className,
  role = "dialog",
}: DialogProps) {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  const hydrated = useHydrated();
  const { reduced } = useMotionPreference();
  const layerRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = () => setOpen(false);
  useModalLayer(open && hydrated, layerRef, { onEscape: close });
  const from = reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter, y: distance.tooltipOffset * 2 };

  return (
    <>
      {trigger?.({ onClick: () => setOpen(true), "aria-haspopup": "dialog", "aria-expanded": open })}
      {hydrated &&
        createPortal(
          <AnimatePresence>
            {open && (
              <div ref={layerRef} key="dialog" className="fixed inset-0 z-50 grid place-items-center p-4">
                <motion.div
                  aria-hidden
                  className="absolute inset-0 bg-su-scrim"
                  onClick={role === "dialog" ? close : undefined}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: dur.base } }}
                  exit={{ opacity: 0, transition: { duration: exitDur(dur.base) } }}
                />
                <motion.div
                  role={role}
                  aria-modal="true"
                  aria-labelledby={`${id}-title`}
                  aria-describedby={description ? `${id}-desc` : undefined}
                  tabIndex={-1}
                  className={cn("relative w-full max-w-md rounded-su-xl border border-su-border bg-su-surface p-6 shadow-su-md outline-none", className)}
                  initial={from}
                  animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: dur.slow, ease: ease.out } }}
                  exit={{ ...from, transition: { duration: exitDur(dur.base), ease: ease.out } }}
                >
                  <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight">
                    {title}
                  </h2>
                  {description && (
                    <p id={`${id}-desc`} className="mt-1.5 text-sm text-su-muted">
                      {description}
                    </p>
                  )}
                  {children && <div className="mt-5">{children}</div>}
                  {actions && <div className="mt-6 flex flex-wrap justify-end gap-2">{actions(close)}</div>}
                  {role === "dialog" && (
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={close}
                      className="absolute end-3 top-3 grid size-9 cursor-pointer place-items-center rounded-full text-su-muted outline-none before:absolute before:-inset-1 before:content-[''] hover:bg-su-border hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
                    >
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5">
                        <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </button>
                  )}
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
