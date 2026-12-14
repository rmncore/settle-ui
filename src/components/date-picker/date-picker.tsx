"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useMemo, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { Calendar, type CalendarProps } from "@/components/calendar";
import { toUtc, type IsoDate } from "@/components/calendar/dates";
import { useOutsidePress } from "@/components/select/listbox";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, scale } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface DatePickerProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange">,
    Pick<CalendarProps, "mode" | "locale" | "weekStartsOn" | "min" | "max" | "isDateDisabled" | "defaultMonth"> {
  /** Selected days (controlled): `[]`, `[day]` or `[start, end]`. */
  value?: IsoDate[];
  /** Initial selection when uncontrolled. */
  defaultValue?: IsoDate[];
  /** Called on each change (range mode reports the start, then the full range). */
  onValueChange?: (value: IsoDate[]) => void;
  /** Field label, also the trigger's name prefix. */
  label: string;
  /** Shown when nothing is selected. Default "Select a date". */
  placeholder?: string;
}

const EMPTY: IsoDate[] = [];

/**
 * A date field whose calendar grows out of it. Picking a day (or the end of
 * a range) closes it and returns focus to the field. Escape and outside
 * presses close it too.
 */
export function DatePicker({
  value: valueProp,
  defaultValue = EMPTY,
  onValueChange,
  label,
  placeholder = "Select a date",
  mode = "single",
  locale = "en-US",
  weekStartsOn,
  min,
  max,
  isDateDisabled,
  defaultMonth,
  className,
  ...rest
}: DatePickerProps) {
  const [value, setValue] = useControllableState({ value: valueProp, defaultValue, onChange: onValueChange });
  const { reduced } = useMotionPreference();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const labelId = useId();
  const dialogId = useId();

  const fmt = useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }), [locale]);
  const text =
    value.length === 0
      ? placeholder
      : value.length === 2
        ? fmt.formatRange(toUtc(value[0]!), toUtc(value[1]!))
        : fmt.format(toUtc(value[0]!));

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };
  useOutsidePress(open, rootRef, () => close(false));

  const from = reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter, y: -4 };

  return (
    <div ref={rootRef} className={cn("relative flex w-72 flex-col gap-1.5", className)} {...rest}>
      <span id={labelId} className="text-sm font-medium">
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-labelledby={`${labelId} ${labelId}-value`}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-su-md border border-su-border bg-su-surface px-3.5 text-start text-sm shadow-su-sm outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg"
      >
        <span id={`${labelId}-value`} className={cn("truncate tabular-nums", value.length === 0 && "text-su-muted")}>
          {text}
        </span>
        <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 shrink-0 text-su-muted">
          <rect x="2.5" y="3.5" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.3" />
          <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            key="popover"
            id={dialogId}
            role="dialog"
            aria-labelledby={labelId}
            data-date-picker-popover=""
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                close(true);
              }
            }}
            className="absolute top-full start-0 z-40 mt-2 origin-top-left rounded-su-xl border border-su-border bg-su-surface p-3 shadow-su-md rtl:origin-top-right"
            initial={from}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: reduced ? dur.fast : dur.base, ease: ease.out } }}
            exit={{ ...from, transition: { duration: exitDur(reduced ? dur.fast : dur.base), ease: ease.out } }}
          >
            <Calendar
              autoFocus
              mode={mode}
              value={value}
              onValueChange={(next) => {
                setValue(next);
                if (mode === "single" || next.length === 2) close(true);
              }}
              locale={locale}
              weekStartsOn={weekStartsOn}
              min={min}
              max={max}
              isDateDisabled={isDateDisabled}
              defaultMonth={defaultMonth}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
