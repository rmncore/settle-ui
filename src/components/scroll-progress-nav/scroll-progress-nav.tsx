"use client";

import { AnimatePresence, motion, useScroll } from "motion/react";
import { useEffect, useId, useState, type ComponentPropsWithoutRef, type RefObject } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, radius, spring, travel } from "@/lib/motion/tokens";

export interface ProgressSection {
  /** Id of the section element on the page. */
  id: string;
  title: string;
}

export interface ScrollProgressNavProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  sections: ProgressSection[];
  /** Scroll container to track; defaults to the window. */
  container?: RefObject<HTMLElement | null>;
  /** Landmark name of the expanded contents. Default "On this page". */
  label?: string;
}

/**
 * A floating pill showing how far you've read and which section you're in.
 * Tap it and it grows into the table of contents; pick a section to jump.
 */
export function ScrollProgressNav({ sections, container, label = "On this page", className, ...rest }: ScrollProgressNavProps) {
  const { reduced } = useMotionPreference();
  const { scrollYProgress } = useScroll(container ? { container } : undefined);
  const [active, setActive] = useState(sections[0]?.id ?? "");
  const [open, setOpen] = useState(false);
  const listId = useId();

  // The active section is the one crossing the middle of the viewport.
  useEffect(() => {
    const root = container?.current ?? null;
    const els = sections.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { root, rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections, container]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const current = sections.find((s) => s.id === active) ?? sections[0];
  const currentId = current?.id;
  const jump = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    setOpen(false);
  };
  const layout = reduced ? { duration: 0 } : spring.layout;

  return (
    <div className={cn("pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4", className)} {...rest}>
      <motion.div
        layout
        transition={{ layout }}
        style={{ borderRadius: open ? radius.xl : radius.pill }}
        className="pointer-events-auto w-max max-w-full overflow-hidden border border-su-border bg-su-surface/85 shadow-su-md backdrop-blur-[20px] backdrop-saturate-[1.4]"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {open ? (
            <motion.nav
              key="list"
              id={listId}
              aria-label={label}
              className="w-72 p-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: dur.base, ease: ease.out, delay: reduced ? 0 : dur.instant } }}
              exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
            >
              <ol>
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      aria-current={s.id === currentId ? "location" : undefined}
                      onClick={() => jump(s.id)}
                      className={cn(
                        "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-su-md px-3 text-start text-sm outline-none hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent",
                        s.id === currentId ? "font-medium text-su-fg" : "text-su-muted",
                      )}
                    >
                      <span className="w-4 text-xs tabular-nums text-su-muted">{i + 1}</span>
                      {s.title}
                    </button>
                  </li>
                ))}
              </ol>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-1 min-h-11 w-full cursor-pointer rounded-su-md text-sm text-su-muted outline-none hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
              >
                Close
              </button>
            </motion.nav>
          ) : (
            <motion.button
              key="pill"
              type="button"
              aria-expanded={false}
              aria-controls={listId}
              aria-label={`${label}: ${current?.title ?? ""}`}
              onClick={() => setOpen(true)}
              className="flex h-11 cursor-pointer items-center gap-3 ps-2 pe-4 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-inset"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: dur.base, ease: ease.out } }}
              exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
            >
              <svg viewBox="0 0 28 28" aria-hidden className="size-7 -rotate-90">
                <circle cx="14" cy="14" r="11" fill="none" stroke="var(--su-border)" strokeWidth="2.5" />
                <motion.circle data-progress-ring="" cx="14" cy="14" r="11" fill="none" stroke="var(--su-accent)" strokeWidth="2.5" strokeLinecap="round" style={{ pathLength: scrollYProgress }} />
              </svg>
              <span aria-hidden className="relative inline-grid overflow-hidden">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={current?.id}
                    className="col-start-1 row-start-1 whitespace-nowrap"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: `${travel.lineIn * 100}%`, filter: `blur(${distance.crossfadeBlur}px)` }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: dur.base, ease: ease.out } }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: `-${travel.lineOut * 100}%`, transition: { duration: exitDur(dur.base), ease: ease.out } }}
                  >
                    {current?.title}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
