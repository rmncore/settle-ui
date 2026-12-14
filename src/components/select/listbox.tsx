"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useId, useRef, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/cn";
import { dur, ease, exitDur, scale, spring } from "@/lib/motion/tokens";

/** One choice in a select or combobox. */
export interface ListOption {
  /** Unique value. */
  value: string;
  /** Visible text; also used for typeahead and filtering. */
  label: string;
  /** Secondary text on the end side. */
  hint?: string;
  /** Shown but not choosable. */
  disabled?: boolean;
}

export const optionId = (listId: string, index: number) => `${listId}-option-${index}`;

/** Next enabled index from `from` in `step` direction; stays put at the ends. */
export function nextEnabled(options: ListOption[], from: number, step: 1 | -1) {
  for (let i = from + step; i >= 0 && i < options.length; i += step) {
    if (!options[i]!.disabled) return i;
  }
  return from;
}

export const firstEnabled = (options: ListOption[]) => options.findIndex((o) => !o.disabled);
export const lastEnabled = (options: ListOption[]) => {
  for (let i = options.length - 1; i >= 0; i--) if (!options[i]!.disabled) return i;
  return -1;
};

/** Closes on a pointer press outside `ref` while `open`. */
export function useOutsidePress(open: boolean, ref: RefObject<HTMLElement | null>, onOutside: () => void) {
  const cb = useRef(onOutside);
  useEffect(() => {
    cb.current = onOutside;
  }, [onOutside]);
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) cb.current();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, ref]);
}

interface ListboxPopoverProps {
  open: boolean;
  id: string;
  options: ListOption[];
  selected: string | null;
  active: number;
  reduced: boolean;
  labelledBy?: string;
  label?: string;
  onActive: (index: number) => void;
  onPick: (option: ListOption) => void;
  renderLabel?: (option: ListOption) => ReactNode;
  empty?: ReactNode;
}

/**
 * The floating listbox shared by Select and Combobox. It grows from the
 * trigger's top edge; one highlight surface glides between options. Focus
 * stays on the trigger (aria-activedescendant), so options are never focused.
 */
export function ListboxPopover({
  open,
  id,
  options,
  selected,
  active,
  reduced,
  labelledBy,
  label,
  onActive,
  onPick,
  renderLabel,
  empty,
}: ListboxPopoverProps) {
  const group = useId();
  const listRef = useRef<HTMLUListElement>(null);

  // Keep the active option in view while moving with the keyboard.
  useEffect(() => {
    if (!open || active < 0) return;
    document.getElementById(optionId(id, active))?.scrollIntoView?.({ block: "nearest" });
  }, [open, active, id]);

  const enter = reduced
    ? { opacity: 1, transition: { duration: dur.fast, ease: ease.out } }
    : { opacity: 1, scale: 1, y: 0, transition: { duration: dur.base, ease: ease.out } };
  const from = reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter, y: -4 };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="popover"
          data-listbox-popover=""
          className="absolute inset-x-0 top-full z-40 mt-2 origin-top overflow-hidden rounded-su-lg border border-su-border bg-su-surface p-1 shadow-su-md"
          initial={from}
          animate={enter}
          exit={{ ...from, transition: { duration: exitDur(reduced ? dur.fast : dur.base), ease: ease.out } }}
        >
          <LayoutGroup id={group}>
            <ul
              ref={listRef}
              id={id}
              role="listbox"
              aria-labelledby={labelledBy}
              aria-label={label}
              tabIndex={-1}
              className="max-h-64 overflow-y-auto overscroll-contain outline-none"
            >
              {options.length === 0 && (
                <li role="presentation" className="px-3 py-2.5 text-sm text-su-muted">
                  {empty ?? "No options"}
                </li>
              )}
              {options.map((option, i) => {
                const isSelected = option.value === selected;
                const isActive = i === active;
                return (
                  <li
                    key={option.value}
                    id={optionId(id, i)}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    data-active={isActive ? "" : undefined}
                    // Keep focus on the trigger while clicking.
                    onPointerDown={(event) => event.preventDefault()}
                    onPointerMove={() => {
                      if (!option.disabled && !isActive) onActive(i);
                    }}
                    onClick={() => {
                      if (!option.disabled) onPick(option);
                    }}
                    className={cn(
                      "relative isolate flex min-h-10 cursor-pointer items-center gap-3 rounded-su-sm px-3 text-sm select-none",
                      option.disabled && "cursor-not-allowed opacity-40",
                    )}
                  >
                    {isActive && !option.disabled && (
                      <motion.span
                        layoutId="su-listbox-active"
                        aria-hidden
                        className="absolute inset-0 -z-10 rounded-su-sm bg-su-border"
                        transition={reduced ? { duration: 0 } : spring.snappy}
                      />
                    )}
                    <span className="min-w-0 flex-1 truncate">{renderLabel ? renderLabel(option) : option.label}</span>
                    {option.hint && <span className="shrink-0 text-xs text-su-muted">{option.hint}</span>}
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden
                      className={cn("size-4 shrink-0 text-su-accent", !isSelected && "invisible")}
                    >
                      <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </li>
                );
              })}
            </ul>
          </LayoutGroup>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
