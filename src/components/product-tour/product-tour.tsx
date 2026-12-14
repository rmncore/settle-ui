"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/button";
import { useHydrated } from "@/lib/use-hydrated";
import { useModalLayer } from "@/lib/use-modal-layer";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, radius, scale, spring } from "@/lib/motion/tokens";

export interface TourStep {
  /** CSS selector of the element to point at. Missing targets centre the card. */
  target: string;
  title: string;
  body: ReactNode;
}

export interface ProductTourProps {
  steps: TourStep[];
  /** Running (controlled). */
  open: boolean;
  /** Called when the tour ends: finished, skipped or Escape. */
  onOpenChange: (open: boolean) => void;
  /** Called with the step index whenever it changes. */
  onStepChange?: (step: number) => void;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Room around the highlighted element, and the card's gap from it. */
const PAD = 6;
const CARD_W = 300;

/**
 * A guided tour: the page dims, a soft-cornered window opens around each
 * feature in turn, and the explanation card glides beside it. The window
 * and card travel together on one spring, so the tour reads as one object
 * moving rather than steps popping.
 */
export function ProductTour({ steps, open, onOpenChange, onStepChange }: ProductTourProps) {
  const hydrated = useHydrated();
  const { reduced } = useMotionPreference();
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [view, setView] = useState({ w: 0, h: 0 });
  const layerRef = useRef<HTMLDivElement>(null);
  // The incoming heading (the outgoing one lingers while it fades, so ids alone are ambiguous).
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const id = useId();
  const end = () => {
    onOpenChange(false);
    setStep(0);
  };
  useModalLayer(open && hydrated, layerRef, { onEscape: end });

  const current = steps[step];

  // Measure the target (and keep measuring on resize/scroll).
  useLayoutEffect(() => {
    if (!open || !current) return;
    const el = document.querySelector<HTMLElement>(current.target);
    el?.scrollIntoView?.({ block: "center", behavior: reduced ? "auto" : "smooth" });
    const measure = () => {
      setView({ w: window.innerWidth, h: window.innerHeight });
      const r = el?.getBoundingClientRect();
      setRect(r && r.width ? { x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true, capture: true });
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, { capture: true });
    };
  }, [open, current, reduced]);

  useEffect(() => {
    if (open) onStepChange?.(step);
  }, [open, step, onStepChange]);

  // Move focus to the card's heading each step so the new text is read.
  useEffect(() => {
    if (open) headingRef.current?.focus({ preventScroll: true });
  }, [open, step]);

  // The card sits below the target if it fits, else above; clamped to the viewport.
  const cardH = 180;
  const below = rect ? rect.y + rect.h + PAD + cardH < view.h : true;
  const cardX = rect ? Math.min(Math.max(PAD * 2, rect.x), Math.max(PAD * 2, view.w - CARD_W - PAD * 2)) : (view.w - CARD_W) / 2;
  const cardY = rect ? (below ? rect.y + rect.h + PAD * 2 : Math.max(PAD * 2, rect.y - cardH - PAD * 2)) : view.h / 2 - cardH / 2;
  const travel = reduced ? { duration: 0 } : spring.layout;
  const hole = rect ?? { x: view.w / 2, y: view.h / 2, w: 0, h: 0 };

  if (!hydrated) return null;
  return createPortal(
    <AnimatePresence>
      {open && current && (
        <div ref={layerRef} key="tour" className="fixed inset-0 z-50">
          <motion.svg
            aria-hidden
            className="absolute inset-0 size-full"
            onClick={end}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: dur.base } }}
            exit={{ opacity: 0, transition: { duration: exitDur(dur.base) } }}
          >
            <defs>
              <mask id={`${id}-mask`}>
                <rect width="100%" height="100%" fill="white" />
                <motion.rect
                  fill="black"
                  rx={radius.md}
                  initial={false}
                  animate={{ x: hole.x, y: hole.y, width: hole.w, height: hole.h }}
                  transition={travel}
                />
              </mask>
            </defs>
            <rect width="100%" height="100%" fill="var(--su-scrim)" mask={`url(#${id}-mask)`} />
          </motion.svg>

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-title-${step}`}
            aria-describedby={`${id}-body-${step}`}
            className="absolute top-0 left-0 rounded-su-lg border border-su-border bg-su-surface p-5 shadow-su-md"
            style={{ width: CARD_W }}
            initial={reduced ? { opacity: 0, x: cardX, y: cardY } : { opacity: 0, scale: scale.enter, x: cardX, y: cardY + distance.tooltipOffset }}
            animate={{ opacity: 1, scale: 1, x: cardX, y: cardY }}
            exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
            transition={{ ...travel, opacity: { duration: dur.base, ease: ease.out } }}
          >
            <p className="text-xs text-su-muted tabular-nums" aria-hidden>
              {step + 1} of {steps.length}
            </p>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={step}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: dur.base, ease: ease.out } }}
                exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
              >
                <h2
                  ref={(el) => {
                    if (el) headingRef.current = el;
                  }}
                  id={`${id}-title-${step}`}
                  tabIndex={-1}
                  className="mt-1 font-semibold tracking-tight outline-none">
                  <span className="sr-only">
                    Step {step + 1} of {steps.length}:{" "}
                  </span>
                  {current.title}
                </h2>
                <div id={`${id}-body-${step}`} className="mt-1.5 text-sm text-su-muted">
                  {current.body}
                </div>
              </motion.div>
            </AnimatePresence>
            <div className="mt-4 flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={end}>
                Skip tour
              </Button>
              <span className="flex-1" />
              {step > 0 && (
                <Button variant="secondary" size="sm" onClick={() => setStep(step - 1)}>
                  Back
                </Button>
              )}
              <Button size="sm" onClick={() => (step === steps.length - 1 ? end() : setStep(step + 1))}>
                {step === steps.length - 1 ? "Done" : "Next"}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
