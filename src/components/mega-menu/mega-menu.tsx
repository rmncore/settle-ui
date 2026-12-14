"use client";

import { motion } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { useOutsidePress } from "@/components/select/listbox";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { delay, distance, dur, ease, radius, spring } from "@/lib/motion/tokens";

export interface MegaMenuSection {
  /** Trigger text. */
  label: string;
  /** Panel contents: usually columns of links. */
  content: ReactNode;
}

export interface MegaMenuProps extends Omit<ComponentPropsWithoutRef<"nav">, "children"> {
  sections: MegaMenuSection[];
  /** Landmark name. Default "Main". */
  label?: string;
}

interface Size {
  w: number;
  h: number;
}

/**
 * Disclosure navigation with one panel that morphs between sections: the
 * surface clips to the new section's size and the contents slide in the
 * direction you moved. Hover opens on a mouse; click, Enter or Space anywhere.
 */
export function MegaMenu({ sections, label = "Main", className, ...rest }: MegaMenuProps) {
  const { reduced, canHover } = useMotionPreference();
  const [active, setActive] = useState<number | null>(null);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [box, setBox] = useState<Size>({ w: 0, h: 0 });
  const rootRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const closeTimer = useRef<number | undefined>(undefined);
  // The panel on show, kept after closing so the surface fades out at its last size.
  const [shown, setShown] = useState(0);
  const hoverOpened = useRef(false);
  const id = useId();
  const open = active !== null;

  // Measure every panel (they share one grid cell) so the surface can clip to each.
  useLayoutEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;
    const measure = () => {
      const panels = Array.from(stack.children) as HTMLElement[];
      setSizes(panels.map((p) => ({ w: p.offsetWidth, h: p.offsetHeight })));
      setBox({ w: stack.offsetWidth, h: stack.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    Array.from(stack.children).forEach((c) => ro.observe(c));
    ro.observe(stack);
    return () => ro.disconnect();
  }, [sections.length]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);
  useOutsidePress(open, rootRef, () => setActive(null));

  const show = (i: number | null) => {
    window.clearTimeout(closeTimer.current);
    if (i !== null) setShown(i);
    setActive(i);
  };
  const closeSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setActive(null), delay.tooltipSkip * 1000);
  };

  const size = sizes[shown] ?? box;
  const clip = `inset(0px ${Math.max(0, box.w - size.w)}px ${Math.max(0, box.h - size.h)}px 0px round ${radius.lg}px)`;
  const instant = reduced ? { duration: 0 } : spring.layout;

  return (
    <nav
      ref={rootRef}
      aria-label={label}
      className={cn("relative inline-block", className)}
      onPointerLeave={(e) => canHover && e.pointerType === "mouse" && open && closeSoon()}
      onPointerEnter={() => window.clearTimeout(closeTimer.current)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && active !== null) {
          e.preventDefault();
          triggers.current[active]?.focus();
          show(null);
        }
      }}
      {...rest}
    >
      <ul className="flex items-center gap-1">
        {sections.map((s, i) => (
          <li key={s.label}>
            <button
              ref={(el) => {
                triggers.current[i] = el;
              }}
              type="button"
              aria-expanded={active === i}
              aria-controls={`${id}-panel-${i}`}
              // A click right after hover-opening keeps it open instead of toggling it shut.
              onClick={() => {
                const viaHover = hoverOpened.current;
                hoverOpened.current = false;
                show(active === i && !viaHover ? null : i);
              }}
              onPointerEnter={(e) => {
                if (!canHover || e.pointerType !== "mouse") return;
                if (active !== i) hoverOpened.current = true;
                show(i);
              }}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full px-4 text-sm outline-none transition-colors duration-(--su-dur-fast) ease-su-standard focus-visible:ring-2 focus-visible:ring-su-accent",
                active === i ? "text-su-fg" : "text-su-muted hover:text-su-fg",
              )}
            >
              {s.label}
              <motion.svg
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden
                className="size-3"
                animate={{ rotate: active === i ? 180 : 0 }}
                transition={reduced ? { duration: 0 } : spring.snappy}
              >
                <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </motion.svg>
            </button>
          </li>
        ))}
      </ul>

      <motion.div
        data-state={open ? "open" : "closed"}
        className="absolute start-0 top-full z-30 origin-top-left pt-2 rtl:origin-top-right"
        initial={false}
        animate={open ? { opacity: 1, scale: 1, y: 0 } : reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: -distance.tooltipOffset }}
        transition={{ duration: open ? dur.base : dur.fast, ease: ease.out }}
        style={{ pointerEvents: open ? "auto" : "none" }}
      >
        <motion.div
          className="relative"
          initial={false}
          animate={{ clipPath: clip }}
          transition={open ? instant : { duration: 0 }}
        >
          <div aria-hidden className="absolute inset-0 rounded-su-lg border border-su-border bg-su-surface shadow-su-md" />
          <div ref={stackRef} className="relative grid items-start justify-items-start">
            {sections.map((s, i) => (
              <motion.div
                key={s.label}
                id={`${id}-panel-${i}`}
                data-mega-panel={i}
                inert={i !== active || undefined}
                className="col-start-1 row-start-1 w-max p-5"
                initial={false}
                animate={
                  i === shown
                    ? { opacity: 1, x: 0 }
                    : reduced
                      ? { opacity: 0, x: 0 }
                      : { opacity: 0, x: (i < shown ? -1 : 1) * distance.tabSlide * 2 }
                }
                transition={{ duration: dur.base, ease: ease.out }}
              >
                {s.content}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </nav>
  );
}
