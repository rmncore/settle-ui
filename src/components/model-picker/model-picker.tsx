"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from "react";
import { useOutsidePress } from "@/components/select/listbox";
import { cn } from "@/lib/cn";
import { useControllableState } from "@/lib/use-controllable-state";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, scale, spring, travel } from "@/lib/motion/tokens";

export interface ModelOption {
  /** Unique value. */
  value: string;
  /** Model name, e.g. "Atlas 3". */
  label: string;
  /** One line on what it is good at. */
  description?: string;
  /** Short tag after the name, e.g. "New" or "Beta". */
  tag?: string;
  /** Shown but not choosable (e.g. needs a higher plan). */
  disabled?: boolean;
}

export interface ModelPickerProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange" | "children"> {
  /** The models to choose from. */
  options: readonly ModelOption[];
  /** Selected model (controlled). */
  value?: string;
  /** Initially selected model when uncontrolled. Defaults to the first enabled option. */
  defaultValue?: string;
  /** Called when the user picks a model. */
  onValueChange?: (value: string) => void;
  /** Accessible name. Default "Model". */
  label?: string;
  /** Which side of the trigger the list opens on. Use "top" inside a composer. Default "bottom". */
  side?: "top" | "bottom";
}

const enabledFrom = (options: readonly ModelOption[], from: number, step: 1 | -1) => {
  for (let i = from + step; i >= 0 && i < options.length; i += step) if (!options[i]!.disabled) return i;
  return from;
};

/**
 * A compact model switcher for AI composers. The list grows out of the
 * trigger, a highlight glides between rows, and the trigger's label rolls to
 * the new name once you choose.
 */
export function ModelPicker({
  options,
  value,
  defaultValue,
  onValueChange,
  label = "Model",
  side = "bottom",
  className,
  ...rest
}: ModelPickerProps) {
  const { reduced } = useMotionPreference();
  const firstEnabled = options.find((o) => !o.disabled)?.value ?? "";
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue: defaultValue ?? firstEnabled,
    onChange: onValueChange,
  });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === selected);
  useOutsidePress(open, rootRef, () => setOpen(false));

  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  const show = (at?: number) => {
    const sel = options.findIndex((o) => o.value === selected);
    setActive(at ?? (sel >= 0 ? sel : options.findIndex((o) => !o.disabled)));
    setOpen(true);
  };

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const choose = (i: number) => {
    const option = options[i];
    if (!option || option.disabled) return;
    setSelected(option.value);
    close();
  };

  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      show();
    }
  };

  const onListKey = (e: KeyboardEvent) => {
    const last = options.length - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => enabledFrom(options, a, 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => enabledFrom(options, a, -1));
        break;
      case "Home":
        e.preventDefault();
        setActive(enabledFrom(options, -1, 1));
        break;
      case "End":
        e.preventDefault();
        setActive(enabledFrom(options, last + 1, -1));
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const k = e.key.toLowerCase();
          const n = options.length;
          for (let step = 1; step <= n; step++) {
            const i = (active + step) % n;
            if (!options[i]!.disabled && options[i]!.label.toLowerCase().startsWith(k)) {
              setActive(i);
              break;
            }
          }
        }
    }
  };

  const offset = side === "top" ? distance.tooltipOffset : -distance.tooltipOffset;
  const from = reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter, y: offset };

  return (
    <div ref={rootRef} className={cn("relative inline-block", className)} {...rest}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`${label}: ${current?.label ?? "none"}`}
        onClick={() => (open ? close() : show())}
        onKeyDown={onTriggerKey}
        className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-medium text-su-fg outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent"
      >
        <span className="relative inline-grid overflow-hidden">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={current?.value ?? "none"}
              className="whitespace-nowrap"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: `${travel.flip * 100}%` }}
              animate={{ opacity: 1, y: 0, transition: { duration: dur.base, ease: ease.out } }}
              exit={
                reduced
                  ? { opacity: 0, transition: { duration: exitDur(dur.fast) } }
                  : { opacity: 0, y: `-${travel.flip * 100}%`, transition: { duration: exitDur(dur.base), ease: ease.out } }
              }
            >
              {current?.label ?? "Choose a model"}
            </motion.span>
          </AnimatePresence>
        </span>
        <svg
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden
          className={cn(
            "size-3 text-su-muted transition-transform duration-(--su-dur-base) ease-su-out",
            reduced && "transition-none",
            open !== (side === "top") && "rotate-180",
          )}
        >
          <path d="M3 4.5 6 7.5l3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-label={label}
            aria-activedescendant={active >= 0 ? `${id}-opt-${active}` : undefined}
            onKeyDown={onListKey}
            initial={from}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: dur.base, ease: ease.out } }}
            exit={{ ...from, transition: { duration: exitDur(dur.base), ease: ease.out } }}
            className={cn(
              "absolute start-0 z-30 w-72 rounded-su-lg border border-su-border bg-su-surface p-1 shadow-su-md outline-none",
              side === "top"
                ? "bottom-full mb-2 origin-bottom-left rtl:origin-bottom-right"
                : "top-full mt-2 origin-top-left rtl:origin-top-right",
            )}
          >
            {options.map((option, i) => {
              const isSelected = option.value === selected;
              return (
                <li
                  key={option.value}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled || undefined}
                  onPointerMove={() => !option.disabled && active !== i && setActive(i)}
                  onClick={() => choose(i)}
                  className={cn(
                    "relative flex cursor-pointer items-start gap-3 rounded-su-md px-3 py-2.5",
                    option.disabled && "cursor-default opacity-45",
                  )}
                >
                  {active === i && (
                    <motion.span
                      layoutId={`${id}-highlight`}
                      aria-hidden
                      className="absolute inset-0 rounded-su-md bg-su-bg ring-1 ring-su-border"
                      transition={reduced ? { duration: 0 } : spring.snappy}
                    />
                  )}
                  <span className="relative min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {option.label}
                      {option.tag && (
                        <span className="rounded-full px-1.5 py-px text-[10px] font-medium text-su-accent ring-1 ring-su-accent/40">
                          {option.tag}
                        </span>
                      )}
                    </span>
                    {option.description && (
                      <span className="mt-0.5 block text-xs leading-snug text-su-muted">{option.description}</span>
                    )}
                  </span>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden
                    className={cn("relative mt-0.5 size-4 shrink-0 text-su-accent", !isSelected && "invisible")}
                  >
                    <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
