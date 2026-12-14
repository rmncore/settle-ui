"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { useOutsidePress } from "@/components/select/listbox";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, radius, scale, spring } from "@/lib/motion/tokens";

export interface BranchItem {
  label: string;
  /** Shown at the end of the row (a shortcut or current value). */
  hint?: string;
  /** Runs the item and closes the menu. Ignored when `items` is given. */
  onSelect?: () => void;
  /** Opens a submenu instead. */
  items?: BranchItem[];
  disabled?: boolean;
}

export interface BranchingMenuProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** Trigger content. */
  trigger: ReactNode;
  /** Accessible name of the trigger when its content isn't text. */
  triggerLabel?: string;
  items: BranchItem[];
}

const items$ = (root: HTMLElement | null) =>
  root ? Array.from(root.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')) : [];

/**
 * A menu whose submenus slide in place, like drilling into a folder: the
 * surface resizes to the new level, the old level slides out the way you
 * came, and Back (or ArrowLeft) slides you home.
 */
export function BranchingMenu({ trigger, triggerLabel, items, className, ...rest }: BranchingMenuProps) {
  const { reduced } = useMotionPreference();
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState<number[]>([]);
  const [dir, setDir] = useState<1 | -1>(1);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  const level = path.reduce<BranchItem[]>((list, i) => list[i]?.items ?? list, items);
  const parent = path.length ? path.slice(0, -1).reduce<BranchItem[]>((l, i) => l[i]?.items ?? l, items)[path[path.length - 1]!] : null;

  const close = (refocus = true) => {
    setOpen(false);
    setPath([]);
    if (refocus) triggerRef.current?.focus();
  };
  useOutsidePress(open, rootRef, () => close(false));

  // Focus the first item of each level as it arrives.
  useEffect(() => {
    if (!open) return;
    const list = items$(menuRef.current?.querySelector(`[data-level="${path.join("/")}"]`) as HTMLElement | null);
    (list.find((el) => !el.hasAttribute("data-back")) ?? list[0])?.focus();
  }, [open, path]);

  const enter = (i: number) => {
    setDir(1);
    setPath((p) => [...p, i]);
  };
  const back = () => {
    setDir(-1);
    setPath((p) => p.slice(0, -1));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const list = items$(menuRef.current?.querySelector(`[data-level="${path.join("/")}"]`) as HTMLElement | null);
    const at = list.indexOf(document.activeElement as HTMLElement);
    const move = (n: number) => list[(n + list.length) % list.length]?.focus();
    if (e.key === "ArrowDown") move(at + 1);
    else if (e.key === "ArrowUp") move(at - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(list.length - 1);
    else if (e.key === "ArrowLeft" && path.length) back();
    else if (e.key === "Escape") {
      if (path.length) back();
      else close();
    }
    else if (e.key === "Tab") return close(false);
    else return;
    e.preventDefault();
  };

  const slide = distance.navSlide;
  const t = reduced ? { duration: dur.fast } : { duration: dur.base, ease: ease.out };

  return (
    <div ref={rootRef} className={cn("relative inline-block", className)} {...rest}>
      <motion.button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${id}-menu` : undefined}
        aria-label={triggerLabel}
        onClick={() => (open ? close() : setOpen(true))}
        onKeyDown={(e) => {
          if ((e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        whileTap={reduced ? undefined : { scale: scale.press }}
        transition={{ duration: dur.instant, ease: ease.out }}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-su-border bg-su-surface px-4 text-sm font-medium shadow-su-sm outline-none focus-visible:ring-2 focus-visible:ring-su-accent"
      >
        {trigger}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id={`${id}-menu`}
            role="menu"
            aria-label={parent?.label ?? triggerLabel ?? (typeof trigger === "string" ? trigger : undefined)}
            onKeyDown={onKeyDown}
            layout
            style={{ borderRadius: radius.lg }}
            className="absolute start-0 top-full z-30 mt-2 w-60 origin-top-left overflow-hidden border border-su-border bg-su-surface p-1.5 shadow-su-md rtl:origin-top-right"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter, y: -distance.tooltipOffset }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: dur.base, ease: ease.out } }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter, transition: { duration: exitDur(dur.base), ease: ease.out } }}
            transition={{ layout: reduced ? { duration: 0 } : spring.layout }}
          >
            <AnimatePresence initial={false} mode="popLayout" custom={dir}>
              <motion.div
                key={path.join("/")}
                data-level={path.join("/")}
                layout="position"
                custom={dir}
                variants={{
                  in: (d: number) => (reduced ? { opacity: 0 } : { opacity: 0, x: d * slide }),
                  at: { opacity: 1, x: 0, transition: t },
                  out: (d: number) => (reduced ? { opacity: 0 } : { opacity: 0, x: -d * slide, transition: { ...t, duration: exitDur(dur.base) } }),
                }}
                initial="in"
                animate="at"
                exit="out"
              >
                {parent && (
                  <button
                    type="button"
                    role="menuitem"
                    data-back=""
                    onClick={back}
                    className="mb-1 flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-su-sm border-b border-su-border px-2.5 text-start text-sm font-medium outline-none hover:bg-su-border focus-visible:bg-su-border"
                  >
                    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 text-su-muted rtl:-scale-x-100">
                      <path d="m10 4-4 4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="sr-only">Back to </span>
                    {parent.label}
                  </button>
                )}
                {level.map((item, i) => (
                  <button
                    key={item.label}
                    type="button"
                    role="menuitem"
                    aria-haspopup={item.items ? "menu" : undefined}
                    aria-disabled={item.disabled || undefined}
                    onClick={() => {
                      if (item.disabled) return;
                      if (item.items) enter(i);
                      else {
                        item.onSelect?.();
                        close();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight" && item.items && !item.disabled) {
                        e.preventDefault();
                        e.stopPropagation();
                        enter(i);
                      }
                    }}
                    className="flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-su-sm px-2.5 text-start text-sm outline-none hover:bg-su-border focus-visible:bg-su-border aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
                  >
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.hint && <span className="text-xs text-su-muted">{item.hint}</span>}
                    {item.items && (
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 text-su-muted rtl:-scale-x-100">
                        <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </button>
                ))}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
