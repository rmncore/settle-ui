"use client";

import { motion } from "motion/react";
import { useId, useRef, useState, type ComponentPropsWithoutRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";
import {
  firstEnabled,
  lastEnabled,
  ListboxPopover,
  nextEnabled,
  optionId,
  useOutsidePress,
  type ListOption,
} from "./listbox";

export interface SelectProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange" | "children"> {
  /** The choices. */
  options: ListOption[];
  /** Selected value (controlled). */
  value?: string | null;
  /** Initially selected value when uncontrolled. */
  defaultValue?: string | null;
  /** Called when the user picks an option. */
  onValueChange?: (value: string) => void;
  /** Shown when nothing is selected. */
  placeholder?: string;
  /** Names the control (or use `aria-labelledby`). */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Prevents opening. */
  disabled?: boolean;
}

/** Milliseconds of quiet before typeahead starts a new search. */
const TYPEAHEAD_RESET = 500;

/**
 * A select whose list grows out of the trigger. Focus never leaves the
 * trigger (WAI-ARIA select-only combobox), so keyboard and screen-reader
 * behaviour matches a native select: arrows, Home/End, typeahead, Enter, Escape.
 */
export function Select({
  options,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  placeholder = "Choose…",
  disabled,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  ...rest
}: SelectProps) {
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange as ((v: string | null) => void) | undefined,
  });
  const { reduced } = useMotionPreference();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const listId = useId();
  const valueId = useId();

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = options[selectedIndex];

  useOutsidePress(open, rootRef, () => setOpen(false));

  const show = (index = selectedIndex >= 0 ? selectedIndex : firstEnabled(options)) => {
    if (disabled) return;
    setActive(index);
    setOpen(true);
  };
  const pick = (option: ListOption) => {
    setValue(option.value);
    setOpen(false);
  };

  const typeahead = (char: string) => {
    const now = Date.now();
    const t = typed.current;
    t.text = now - t.at > TYPEAHEAD_RESET ? char : t.text + char;
    t.at = now;
    const start = open ? active : selectedIndex;
    // A new single letter cycles past the current option; a longer prefix may stay on it.
    const base = start < 0 ? 0 : start + (t.text.length === 1 ? 1 : 0);
    const order = [...options.keys()].map((k) => (k + base) % options.length);
    const hit = order.find((i) => !options[i]!.disabled && options[i]!.label.toLowerCase().startsWith(t.text.toLowerCase()));
    if (hit === undefined) return;
    if (open) setActive(hit);
    else setValue(options[hit]!.value);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { key } = event;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        event.preventDefault();
        show();
      } else if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
        typeahead(key);
      }
      return;
    }
    switch (key) {
      case "ArrowDown":
        event.preventDefault();
        setActive((a) => nextEnabled(options, a, 1));
        return;
      case "ArrowUp":
        event.preventDefault();
        setActive((a) => nextEnabled(options, a, -1));
        return;
      case "Home":
        event.preventDefault();
        setActive(firstEnabled(options));
        return;
      case "End":
        event.preventDefault();
        setActive(lastEnabled(options));
        return;
      case "Enter":
      case " ": {
        event.preventDefault();
        const option = options[active];
        if (option && !option.disabled) pick(option);
        return;
      }
      case "Escape":
        event.preventDefault();
        setOpen(false);
        return;
      case "Tab":
        setOpen(false);
        return;
      default:
        if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) typeahead(key);
    }
  };

  return (
    <div ref={rootRef} className={cn("relative w-64", className)} {...rest}>
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? optionId(listId, active) : undefined}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy ? `${labelledBy} ${valueId}` : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        className={cn(
          "flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-su-md border border-su-border bg-su-surface px-3.5 text-start text-sm shadow-su-sm outline-none",
          "transition-colors duration-(--su-dur-fast) ease-su-standard pointer-fine:hover:border-[color-mix(in_oklch,var(--su-fg)_22%,transparent)]",
          "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
          "disabled:cursor-not-allowed disabled:opacity-40",
        )}
      >
        <span id={valueId} className={cn("truncate", !selected && "text-su-muted")}>
          {selected?.label ?? placeholder}
        </span>
        <motion.svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden
          className="size-4 shrink-0 text-su-muted"
          animate={{ rotate: open ? 180 : 0 }}
          transition={reduced ? { duration: 0 } : spring.snappy}
        >
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </button>
      <ListboxPopover
        open={open}
        id={listId}
        options={options}
        selected={value}
        active={active}
        reduced={reduced}
        labelledBy={labelledBy}
        label={ariaLabel}
        onActive={setActive}
        onPick={pick}
      />
    </div>
  );
}
