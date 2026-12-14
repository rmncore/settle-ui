"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";
import { useHydrated } from "@/lib/use-hydrated";
import { addDays, addMonths, dayOfWeek, firstOfMonth, monthGrid, monthOf, todayIso, toUtc, type IsoDate } from "./dates";

export interface CalendarProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** `single` (default) picks one day; `range` picks a start and an end. */
  mode?: "single" | "range";
  /** Selected days as ISO strings: `[]`, `[day]` or `[start, end]` (controlled). */
  value?: IsoDate[];
  /** Initial selection when uncontrolled. */
  defaultValue?: IsoDate[];
  /** Called with the new selection. In range mode, `[start]` then `[start, end]`. */
  onValueChange?: (value: IsoDate[]) => void;
  /** Month shown first ("YYYY-MM"). Defaults to the selection's month, else today's. Pass it for stable SSR. */
  defaultMonth?: string;
  /** BCP 47 locale for names. Default "en-US". */
  locale?: string;
  /** 0 = Sunday (default), 1 = Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Earliest selectable day. */
  min?: IsoDate;
  /** Latest selectable day. */
  max?: IsoDate;
  /** Extra rule for unavailable days. */
  isDateDisabled?: (date: IsoDate) => boolean;
  /** Move focus to the focused day on mount (used inside popovers). */
  autoFocus?: boolean;
}

const EMPTY: IsoDate[] = [];

/**
 * A month grid with one selection surface that glides between days. Months
 * slide in from the direction you're moving; ranges show a live preview
 * while you choose the end. WAI-ARIA date grid keyboard model.
 */
export function Calendar({
  mode = "single",
  value: valueProp,
  defaultValue = EMPTY,
  onValueChange,
  defaultMonth,
  locale = "en-US",
  weekStartsOn = 0,
  min,
  max,
  isDateDisabled,
  autoFocus = false,
  className,
  ...rest
}: CalendarProps) {
  const [value, setValue] = useControllableState({ value: valueProp, defaultValue, onChange: onValueChange });
  const { reduced, canHover } = useMotionPreference();
  const hydrated = useHydrated();
  const today = hydrated ? todayIso() : null;
  const [month, setMonth] = useState(() => monthOf(value[0] ?? (defaultMonth ? firstOfMonth(defaultMonth) : todayIso())));
  // Start on the selection, else the 1st, moved forward to `min` so the first focus is never a disabled day.
  const [focused, setFocused] = useState<IsoDate>(() => {
    const first = value[0] ?? firstOfMonth(month);
    return min !== undefined && first < min ? min : first;
  });
  const [dir, setDir] = useState<1 | -1>(1);
  const [hover, setHover] = useState<IsoDate | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(autoFocus);
  const id = useId();

  const fmt = useMemo(
    () => ({
      month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }),
      full: new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }),
      weekdayLong: new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }),
      day: new Intl.DateTimeFormat(locale, { day: "numeric", timeZone: "UTC" }),
    }),
    [locale],
  );

  const weeks = monthGrid(month, weekStartsOn);
  // The grid's single Tab stop: the focused day, or the 1st when it's in another month.
  const tabStop = monthOf(focused) === month ? focused : firstOfMonth(month);
  const disabled = (d: IsoDate) => (min !== undefined && d < min) || (max !== undefined && d > max) || !!isDateDisabled?.(d);

  // After keyboard navigation (or on mount in a popover), focus the focused day.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus();
  }, [focused, month]);

  const showMonth = (next: string) => {
    if (next === month) return;
    setDir(next > month ? 1 : -1);
    setMonth(next);
  };

  const focusDay = (d: IsoDate) => {
    moveFocus.current = true;
    setFocused(d);
    showMonth(monthOf(d));
  };

  const select = (d: IsoDate) => {
    if (disabled(d)) return;
    setFocused(d);
    if (mode === "single") return setValue([d]);
    const start = value[0];
    if (value.length !== 1 || start === undefined || d < start) setValue([d]);
    else setValue([start, d]);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, d: IsoDate) => {
    const rtl = gridRef.current ? getComputedStyle(gridRef.current).direction === "rtl" : false;
    const dow = (dayOfWeek(d) - weekStartsOn + 7) % 7;
    const moves: Record<string, () => IsoDate> = {
      ArrowLeft: () => addDays(d, rtl ? 1 : -1),
      ArrowRight: () => addDays(d, rtl ? -1 : 1),
      ArrowUp: () => addDays(d, -7),
      ArrowDown: () => addDays(d, 7),
      Home: () => addDays(d, -dow),
      End: () => addDays(d, 6 - dow),
      PageUp: () => addMonths(d, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(d, event.shiftKey ? 12 : 1),
    };
    const go = moves[event.key];
    if (!go) return;
    event.preventDefault();
    focusDay(go());
  };

  // Range drawn for each day: committed, or a preview toward the hovered/focused day.
  const [start, end] = value;
  const previewEnd = mode === "range" && value.length === 1 && start !== undefined ? (hover ?? null) : null;
  const rangeEnd = end ?? (previewEnd && previewEnd > start! ? previewEnd : undefined);
  const inRange = (d: IsoDate) => start !== undefined && rangeEnd !== undefined && d > start && d < rangeEnd;

  const slide = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, x: dir * distance.tabSlide * 2 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -dir * distance.tabSlide * 2 },
      };

  const navButton =
    "relative grid size-9 cursor-pointer place-items-center rounded-full text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard before:absolute before:-inset-1 before:content-[''] pointer-fine:hover:bg-su-border pointer-fine:hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent";

  return (
    <div className={cn("w-80 select-none", className)} {...rest}>
      <div className="mb-3 flex items-center justify-between">
        <h2 id={`${id}-label`} aria-live="polite" className="ps-2 text-sm font-semibold">
          {fmt.month.format(toUtc(firstOfMonth(month)))}
        </h2>
        <div className="flex gap-1">
          <button type="button" aria-label="Previous month" className={navButton} onClick={() => showMonth(monthOf(addMonths(firstOfMonth(month), -1)))}>
            <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 rtl:-scale-x-100">
              <path d="m10 4-4 4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" aria-label="Next month" className={navButton} onClick={() => showMonth(monthOf(addMonths(firstOfMonth(month), 1)))}>
            <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 rtl:-scale-x-100">
              <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <div ref={gridRef} role="grid" aria-labelledby={`${id}-label`} onPointerLeave={() => setHover(null)} className="overflow-hidden">
        <div role="row" className="grid grid-cols-7">
          {weeks[0]!.map((d) => (
            <span key={d} role="columnheader" aria-label={fmt.weekdayLong.format(toUtc(d))} className="grid h-8 place-items-center text-xs text-su-muted">
              {fmt.weekday.format(toUtc(d))}
            </span>
          ))}
        </div>
        <LayoutGroup id={id}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={month}
              role="rowgroup"
              initial={slide.initial}
              animate={{ ...slide.animate, transition: { duration: reduced ? dur.fast : dur.base, ease: ease.out } }}
              exit={{ ...slide.exit, transition: { duration: exitDur(reduced ? dur.fast : dur.base), ease: ease.out } }}
            >
              {weeks.map((week) => (
                <div key={week[0]} role="row" className="grid grid-cols-7">
                  {week.map((d) => {
                    const outside = monthOf(d) !== month;
                    const isStart = d === start;
                    const isEnd = rangeEnd === d;
                    const selected = mode === "single" ? d === start : isStart || d === end;
                    const band = mode === "range" && (inRange(d) || (isStart && rangeEnd !== undefined && rangeEnd !== start) || (rangeEnd === d && d !== start));
                    const preview = end === undefined;
                    if (outside) return <span key={d} role="gridcell" aria-hidden className="h-10" />;
                    return (
                      <span key={d} role="gridcell" aria-selected={selected} className="relative grid h-10 place-items-center">
                        {band && (
                          <span
                            aria-hidden
                            data-calendar-band=""
                            className={cn(
                              "absolute inset-y-1",
                              isStart ? "start-1/2 end-0" : rangeEnd === d ? "start-0 end-1/2" : "inset-x-0",
                              preview ? "bg-su-accent/8" : "bg-su-accent/15",
                            )}
                          />
                        )}
                        <button
                          type="button"
                          data-date={d}
                          tabIndex={d === tabStop ? 0 : -1}
                          aria-label={fmt.full.format(toUtc(d))}
                          aria-current={d === today ? "date" : undefined}
                          disabled={disabled(d)}
                          onClick={() => select(d)}
                          onKeyDown={(event) => onKeyDown(event, d)}
                          onFocus={() => setFocused(d)}
                          onPointerEnter={() => canHover && setHover(d)}
                          className={cn(
                            "relative isolate grid size-10 cursor-pointer place-items-center rounded-full text-sm tabular-nums outline-none",
                            "transition-colors duration-(--su-dur-fast) ease-su-standard",
                            selected ? "text-su-accent-fg" : "text-su-fg pointer-fine:hover:bg-su-border",
                            d === today && !selected && "font-semibold text-su-accent",
                            "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
                            "disabled:cursor-not-allowed disabled:text-su-muted disabled:line-through disabled:opacity-50",
                          )}
                        >
                          {selected && (
                            <motion.span
                              layoutId={mode === "single" ? "su-cal-selected" : isStart ? "su-cal-start" : "su-cal-end"}
                              data-calendar-selected=""
                              aria-hidden
                              className="absolute inset-0 -z-10 rounded-full bg-su-accent"
                              transition={reduced ? { duration: 0 } : spring.snappy}
                            />
                          )}
                          {isEnd && !selected && preview && (
                            <span aria-hidden className="absolute inset-0 -z-10 rounded-full border border-dashed border-su-accent" />
                          )}
                          {fmt.day.format(toUtc(d))}
                        </button>
                      </span>
                    );
                  })}
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </LayoutGroup>
      </div>
    </div>
  );
}
