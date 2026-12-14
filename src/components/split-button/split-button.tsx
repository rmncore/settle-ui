"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type KeyboardEvent, type ReactNode } from "react";
import { useOutsidePress } from "@/components/select/listbox";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, scale, spring } from "@/lib/motion/tokens";

export interface SplitAction {
  /** Menu text. */
  label: string;
  /** Secondary text, e.g. a shortcut. */
  hint?: string;
  onSelect: () => void;
  disabled?: boolean;
}

export interface SplitButtonProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** The main action's label. */
  children: ReactNode;
  /** Runs the main action. */
  onClick: () => void;
  /** Alternatives shown in the menu. */
  actions: SplitAction[];
  /** Accessible name for the menu button. Default "More options". */
  menuLabel?: string;
}

/**
 * A primary action fused to a chevron that opens related alternatives. The
 * menu grows from the chevron's corner; focus moves into it and comes back
 * when it closes (WAI-ARIA menu button).
 */
export function SplitButton({ children, onClick, actions, menuLabel = "More options", className, ...rest }: SplitButtonProps) {
  const { reduced } = useMotionPreference();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };
  useOutsidePress(open, rootRef, () => close(false));

  const items = () => Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? []);

  // Focus the first item once the menu is in the DOM.
  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')?.focus();
  }, [open]);

  const onMenuKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    const go = (n: number) => {
      event.preventDefault();
      list[(n + list.length) % list.length]?.focus();
    };
    if (event.key === "ArrowDown") go(i + 1);
    else if (event.key === "ArrowUp") go(i - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(list.length - 1);
    else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") close(false);
  };

  const half =
    "relative inline-flex h-11 cursor-pointer items-center bg-su-fg text-sm font-medium text-su-bg outline-none transition-opacity duration-(--su-dur-fast) ease-su-standard pointer-fine:hover:opacity-90 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg";
  const from = reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter, y: -4 };

  return (
    <div ref={rootRef} className={cn("relative inline-flex", className)} {...rest}>
      <div role="group" className="inline-flex rounded-full shadow-su-sm">
        <motion.button
          type="button"
          onClick={onClick}
          whileTap={reduced ? undefined : { scale: scale.press }}
          transition={{ duration: dur.instant, ease: ease.out }}
          className={cn(half, "rounded-s-full ps-5 pe-4")}
        >
          {children}
        </motion.button>
        <span aria-hidden className="w-px bg-su-bg/25" />
        <button
          ref={triggerRef}
          type="button"
          aria-label={menuLabel}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => (open ? close() : setOpen(true))}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);
            }
          }}
          className={cn(half, "rounded-e-full ps-3 pe-3.5")}
        >
          <motion.svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4" animate={{ rotate: open ? 180 : 0 }} transition={reduced ? { duration: 0 } : spring.snappy}>
            <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={menuLabel}
            onKeyDown={onMenuKey}
            data-split-menu=""
            className="absolute top-full end-0 z-40 mt-2 min-w-56 origin-top-right rounded-su-lg border border-su-border bg-su-surface p-1 shadow-su-md rtl:origin-top-left"
            initial={from}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: reduced ? dur.fast : dur.base, ease: ease.out } }}
            exit={{ ...from, transition: { duration: exitDur(reduced ? dur.fast : dur.base), ease: ease.out } }}
          >
            {actions.map((a) => (
              <button
                key={a.label}
                type="button"
                role="menuitem"
                tabIndex={-1}
                disabled={a.disabled}
                onClick={() => {
                  a.onSelect();
                  close();
                }}
                className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-6 rounded-su-sm px-3 text-start text-sm outline-none pointer-fine:hover:bg-su-border focus-visible:bg-su-border disabled:cursor-not-allowed disabled:opacity-40"
              >
                {a.label}
                {a.hint && <span className="text-xs text-su-muted">{a.hint}</span>}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
