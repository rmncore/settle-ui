"use client";

import { LayoutGroup, motion } from "motion/react";
import { useId, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { scale, spring, dur, ease } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface PaginationProps extends Omit<ComponentPropsWithoutRef<"nav">, "children" | "defaultValue" | "onChange"> {
  /** Number of pages (≥ 1). */
  count: number;
  /** Current page, 1-based (controlled). */
  page?: number;
  /** Initial page when uncontrolled. Default 1. */
  defaultPage?: number;
  /** Called with the new page. */
  onPageChange?: (page: number) => void;
  /** Pages shown either side of the current one before folding into "…". Default 1. */
  siblings?: number;
  /** Landmark name. Default "Pagination". */
  label?: string;
}

/** Page numbers to show, with `null` for a fold. Always shows first, last and the window around `page`. */
export function pageWindow(count: number, page: number, siblings: number): (number | null)[] {
  // Always the same number of slots, so the row never changes length as you page.
  const slots = siblings * 2 + 5; // first, last, current, siblings, two folds
  const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  if (count <= slots) return range(1, count);
  if (page - siblings <= 3) return [...range(1, slots - 2), null, count];
  if (page + siblings >= count - 2) return [1, null, ...range(count - (slots - 3), count)];
  return [1, null, ...range(page - siblings, page + siblings), null, count];
}

/**
 * Page numbers with one indicator that slides to the current page. Long
 * ranges fold into "…" around a window that follows the current page.
 */
export function Pagination({
  count,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  siblings = 1,
  label = "Pagination",
  className,
  ...rest
}: PaginationProps) {
  const [page, setPage] = useControllableState({ value: pageProp, defaultValue: defaultPage, onChange: onPageChange });
  const { reduced } = useMotionPreference();
  const group = useId();
  const go = (p: number) => setPage(Math.min(count, Math.max(1, p)));
  const cell =
    "relative isolate grid h-10 min-w-10 cursor-pointer place-items-center rounded-full px-2 text-sm tabular-nums outline-none transition-colors duration-(--su-dur-fast) ease-su-standard focus-visible:ring-2 focus-visible:ring-su-accent disabled:cursor-not-allowed disabled:opacity-40";

  const arrow = (dir: -1 | 1) => (
    <motion.button
      type="button"
      aria-label={dir < 0 ? "Previous page" : "Next page"}
      disabled={dir < 0 ? page <= 1 : page >= count}
      onClick={() => go(page + dir)}
      whileTap={reduced ? undefined : { scale: scale.press }}
      transition={{ duration: dur.instant, ease: ease.out }}
      className={cn(cell, "text-su-muted pointer-fine:hover:bg-su-border pointer-fine:hover:text-su-fg")}
    >
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 rtl:-scale-x-100">
        <path d={dir < 0 ? "m10 4-4 4 4 4" : "m6 4 4 4-4 4"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </motion.button>
  );

  return (
    <nav aria-label={label} className={className} {...rest}>
      <LayoutGroup id={group}>
        <ul className="flex items-center gap-1">
          <li>{arrow(-1)}</li>
          {pageWindow(count, page, siblings).map((p, i) =>
            p === null ? (
              <li key={`fold-${i}`} aria-hidden className="grid h-10 min-w-6 place-items-center text-sm text-su-muted">
                …
              </li>
            ) : (
              <li key={p}>
                <button
                  type="button"
                  aria-label={`Page ${p}`}
                  aria-current={p === page ? "page" : undefined}
                  onClick={() => go(p)}
                  className={cn(cell, p === page ? "text-su-bg" : "text-su-fg pointer-fine:hover:bg-su-border")}
                >
                  {p === page && (
                    <motion.span
                      layoutId="su-pagination-current"
                      data-pagination-current=""
                      aria-hidden
                      className="absolute inset-0 -z-10 rounded-full bg-su-fg"
                      transition={reduced ? { duration: 0 } : spring.snappy}
                    />
                  )}
                  {p}
                </button>
              </li>
            ),
          )}
          <li>{arrow(1)}</li>
        </ul>
      </LayoutGroup>
    </nav>
  );
}
