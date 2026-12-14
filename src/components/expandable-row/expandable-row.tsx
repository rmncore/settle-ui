"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface ExpandableItem {
  id: string;
  /** Cells of the summary row, in column order. The first names the row. */
  cells: ReactNode[];
  /** Revealed below the row. */
  detail: ReactNode;
}

export interface ExpandableRowsProps extends Omit<ComponentPropsWithoutRef<"div">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "defaultValue"> {
  items: ExpandableItem[];
  /** Column headers (visual and for screen readers). */
  headers: string[];
  /** CSS `grid-template-columns` for the summary row (excluding the chevron). Default: equal columns. */
  template?: string;
  /** Open row ids (controlled). */
  open?: string[];
  defaultOpen?: string[];
  onOpenChange?: (ids: string[]) => void;
  /** Allow several rows open at once. Default true. */
  multiple?: boolean;
}

/**
 * List rows that open a detail panel underneath. The panel unrolls with a
 * clip (no height animation) while rows below glide down to make room, and
 * the chevron turns on a spring.
 */
export function ExpandableRows({
  items,
  headers,
  template,
  open: openProp,
  defaultOpen = [],
  onOpenChange,
  multiple = true,
  className,
  ...rest
}: ExpandableRowsProps) {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  const { reduced } = useMotionPreference();
  const group = useId();
  const cols = template ?? `repeat(${headers.length}, minmax(0, 1fr))`;
  const grid = { gridTemplateColumns: `${cols} 2.75rem` };
  const toggle = (rowId: string) =>
    setOpen(open.includes(rowId) ? open.filter((o) => o !== rowId) : multiple ? [...open, rowId] : [rowId]);
  const layout = reduced ? false : ("position" as const);

  return (
    <div className={cn("w-full overflow-hidden rounded-su-lg border border-su-border", className)} {...rest}>
      <div aria-hidden className="grid items-center gap-4 border-b border-su-border bg-su-surface px-4 py-3 text-xs font-medium text-su-muted" style={grid}>
        {headers.map((h) => (
          <span key={h}>{h}</span>
        ))}
      </div>
      <LayoutGroup id={group}>
        <ul>
          {items.map((item) => {
            const on = open.includes(item.id);
            return (
              <motion.li key={item.id} layout={layout} transition={spring.layout} className="border-b border-su-border last:border-0">
                <h3>
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={`${group}-${item.id}`}
                    onClick={() => toggle(item.id)}
                    className="grid min-h-12 w-full cursor-pointer items-center gap-4 px-4 py-3 text-start text-sm outline-none hover:bg-su-border/40 focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-inset"
                    style={grid}
                  >
                    {item.cells.map((c, i) => (
                      <span key={i} className={i === 0 ? "font-medium" : "text-su-muted"}>
                        <span className="sr-only">{headers[i]}: </span>
                        {c}
                      </span>
                    ))}
                    <motion.svg
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden
                      className="size-4 justify-self-end text-su-muted"
                      initial={false}
                      animate={{ rotate: on ? 180 : 0 }}
                      transition={reduced ? { duration: 0 } : spring.snappy}
                    >
                      <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </motion.svg>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      key="detail"
                      id={`${group}-${item.id}`}
                      role="region"
                      aria-label={`${typeof item.cells[0] === "string" ? item.cells[0] : headers[0]} details`}
                      layout={layout}
                      className="px-4 pb-5 text-sm"
                      initial={reduced ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                      animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)", transition: { duration: dur.base, ease: ease.out } }}
                      exit={
                        reduced
                          ? { opacity: 0, transition: { duration: exitDur(dur.fast) } }
                          : { opacity: 0, clipPath: "inset(0 0 100% 0)", transition: { duration: exitDur(dur.base), ease: ease.out } }
                      }
                    >
                      {item.detail}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ul>
      </LayoutGroup>
    </div>
  );
}
