"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/use-hydrated";
import { useModalLayer } from "@/lib/use-modal-layer";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, radius, spring } from "@/lib/motion/tokens";

export interface MorphingDialogProps {
  /** Accessible name of the card button and the dialog. */
  title: string;
  /** What the card shows at rest. Shared parts animate into the dialog. */
  card: ReactNode;
  /** Extra content revealed once the dialog has opened. */
  children: ReactNode;
  /** Media shown at the top of both card and dialog; it morphs between them. */
  media?: ReactNode;
  /** Card class (size it here). */
  className?: string;
}

/**
 * A card that opens into a dialog by growing out of itself: the surface and
 * media morph with a shared-element transition, the extra content fades in
 * once the shape has settled, and closing returns it to the card.
 */
export function MorphingDialog({ title, card, children, media, className }: MorphingDialogProps) {
  const [open, setOpen] = useState(false);
  const hydrated = useHydrated();
  const { reduced } = useMotionPreference();
  const layerRef = useRef<HTMLDivElement>(null);
  const id = useId();
  useModalLayer(open && hydrated, layerRef, { onEscape: () => setOpen(false) });
  const morph = reduced ? { duration: 0 } : spring.layout;
  const fade = { duration: reduced ? dur.fast : dur.base, ease: ease.out };

  const surface = "overflow-hidden border border-su-border bg-su-surface shadow-su-sm";

  return (
    <>
      {/* The button stays mounted while open so focus can return to it. */}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={title}
        onClick={() => setOpen(true)}
        className={cn("relative block cursor-pointer text-start outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg", className)}
        style={{ borderRadius: radius.lg }}
      >
        {open ? (
          <div aria-hidden className="invisible">
            {media}
            <div className="p-4">{card}</div>
          </div>
        ) : (
          <motion.div layoutId={`${id}-surface`} transition={morph} className={surface} style={{ borderRadius: radius.lg }}>
            {media && (
              <motion.div layoutId={`${id}-media`} transition={morph}>
                {media}
              </motion.div>
            )}
            <motion.div layoutId={`${id}-body`} layout="position" transition={morph} className="p-4">
              {card}
            </motion.div>
          </motion.div>
        )}
      </button>

      {hydrated &&
        createPortal(
          <AnimatePresence>
            {open && (
              <div ref={layerRef} key="layer" className="fixed inset-0 z-50 grid place-items-center p-4">
                <motion.div
                  aria-hidden
                  className="absolute inset-0 bg-su-scrim"
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: dur.base } }}
                  exit={{ opacity: 0, transition: { duration: exitDur(dur.base) } }}
                />
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={title}
                  tabIndex={-1}
                  layoutId={`${id}-surface`}
                  transition={morph}
                  className={cn("relative w-full max-w-lg outline-none", surface, "shadow-su-md")}
                  style={{ borderRadius: radius.xl }}
                >
                  {media && (
                    <motion.div layoutId={`${id}-media`} transition={morph}>
                      {media}
                    </motion.div>
                  )}
                  <motion.div layoutId={`${id}-body`} layout="position" transition={morph} className="p-6">
                    {card}
                    <motion.div
                      className="mt-4 text-sm leading-relaxed text-su-muted"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { ...fade, delay: reduced ? 0 : dur.fast } }}
                      exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
                    >
                      {children}
                    </motion.div>
                  </motion.div>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={() => setOpen(false)}
                    className="absolute end-3 top-3 grid size-9 cursor-pointer place-items-center rounded-full bg-su-surface/80 text-su-fg shadow-su-sm outline-none backdrop-blur-[20px] before:absolute before:-inset-1 before:content-[''] focus-visible:ring-2 focus-visible:ring-su-accent"
                  >
                    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5">
                      <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
