"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import {
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, spring, stagger } from "@/lib/motion/tokens";
import { useHydrated } from "@/lib/use-hydrated";

export type UptimeStatus = "operational" | "degraded" | "outage";

export interface UptimeDay {
  /** ISO date, `YYYY-MM-DD`. */
  date: string;
  status: UptimeStatus;
  /** Fraction of the day the service was up, 0–1. */
  uptime: number;
}

export interface UptimeBarsProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** Service name. Names the row for assistive tech. */
  name: string;
  /** One entry per day, oldest first. */
  days: readonly UptimeDay[];
  /** Locale for dates and percentages. */
  locale?: string;
}

const STATUS_LABEL: Record<UptimeStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  outage: "Outage",
};

/** Bar fill per status: one accent, strength carries severity. */
const STATUS_CLASS: Record<UptimeStatus, string> = {
  operational: "bg-su-fg/25",
  degraded: "bg-su-accent/55",
  outage: "bg-su-accent",
};

/** Bar rise on inspect, and entrance start scale. Visual constants. */
const RISE = 1.12;
const ENTER_FROM = 0.2;
/** Latest start for the last bar in the entrance, seconds. */
const STAGGER_CAP = 0.4;

/** A service's history as thin daily bars you can inspect by pointer or keyboard. */
export function UptimeBars({ name, days, locale = "en-US", className, ...rest }: UptimeBarsProps) {
  const { reduced } = useMotionPreference();
  const hydrated = useHydrated();
  const rowRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rowRef, { once: true, amount: 0.6 });
  const baseId = useId();
  const [active, setActive] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);

  const dateFmt = useMemo(() => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" }), [locale]);
  const longDateFmt = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }),
    [locale],
  );
  const pctFmt = useMemo(
    () => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }),
    [locale],
  );

  const last = days.at(-1);
  const mean = days.length ? days.reduce((a, d) => a + d.uptime, 0) / days.length : 0;
  const perBar = days.length > 1 ? Math.min(stagger.tight, STAGGER_CAP / (days.length - 1)) : 0;
  const animateEntrance = hydrated && !reduced;
  const shown = active ?? (focused ? days.length - 1 : null);
  const shownDay = shown === null ? undefined : days[shown];

  const describe = (day: UptimeDay) =>
    `${longDateFmt.format(new Date(day.date))}: ${STATUS_LABEL[day.status]}, ${pctFmt.format(day.uptime)} uptime`;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (days.length === 0) return;
    const current = active ?? days.length - 1;
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = Math.min(days.length - 1, current + 1);
        break;
      case "ArrowLeft":
        next = Math.max(0, current - 1);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = days.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setActive(next);
  };

  return (
    <div className={cn("w-full", className)} {...rest}>
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-sm font-medium text-su-fg">{name}</span>
        {last && (
          <span className="inline-flex items-center gap-1.5 text-xs text-su-muted">
            <span aria-hidden className={cn("size-1.5 rounded-full", STATUS_CLASS[last.status])} />
            {STATUS_LABEL[last.status]}
          </span>
        )}
      </div>

      {days.length === 0 ? (
        <p className="mt-3 rounded-su-sm border border-dashed border-su-border py-4 text-center text-xs text-su-muted">
          No data yet
        </p>
      ) : (
        <>
          <div className="relative mt-8">
            {/* Inspect label: slides between bars instead of blinking. The track spans the row,
                so translating it by N% of its own width lands on bar N — a transform, not `left`. */}
            <AnimatePresence>
              {shownDay && shown !== null && (
                <motion.div
                  key="label"
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 -top-7 z-10"
                  initial={{ opacity: 0, x: `${((shown + 0.5) / days.length) * 100}%` }}
                  animate={{ opacity: 1, x: `${((shown + 0.5) / days.length) * 100}%` }}
                  exit={{ opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
                  transition={
                    reduced
                      ? { duration: dur.fast, ease: ease.out }
                      : { x: spring.snappy, opacity: { duration: dur.fast, ease: ease.out } }
                  }
                >
                  <span
                    data-uptime-label=""
                    className="absolute left-0 -translate-x-1/2 whitespace-nowrap rounded-su-sm border border-su-border bg-su-surface px-2 py-0.5 text-[11px] font-medium text-su-fg shadow-su-sm"
                  >
                    {dateFmt.format(new Date(shownDay.date))} · {STATUS_LABEL[shownDay.status]} ·{" "}
                    {pctFmt.format(shownDay.uptime)}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <div
              ref={rowRef}
              role="listbox"
              aria-label={`${name}, daily uptime`}
              aria-activedescendant={active === null ? undefined : `${baseId}-${active}`}
              tabIndex={0}
              onKeyDown={handleKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => {
                setFocused(false);
                setActive(null);
              }}
              onPointerLeave={() => setActive(null)}
              className="flex h-9 items-stretch gap-[2px] rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-bg"
            >
              {days.map((day, i) => (
                <div
                  key={day.date}
                  id={`${baseId}-${i}`}
                  role="option"
                  aria-selected={active === i}
                  aria-label={describe(day)}
                  data-status={day.status}
                  onPointerEnter={() => setActive(i)}
                  className="flex min-w-[2px] flex-1 items-end"
                >
                  <motion.span
                    aria-hidden
                    className={cn("block h-full w-full rounded-[1.5px]", STATUS_CLASS[day.status])}
                    style={{ originY: 1 }}
                    initial={animateEntrance ? { scaleY: ENTER_FROM, opacity: 0 } : false}
                    animate={{
                      scaleY: !animateEntrance || inView ? (active === i && !reduced ? RISE : 1) : ENTER_FROM,
                      opacity: !animateEntrance || inView ? 1 : 0,
                    }}
                    transition={
                      inView && active === null
                        ? { ...spring.snappy, delay: animateEntrance ? i * perBar : 0 }
                        : spring.snappy
                    }
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-su-muted tabular-nums">
            <span>{dateFmt.format(new Date(days[0]!.date))}</span>
            <span>{pctFmt.format(mean)} uptime</span>
            <span>Today</span>
          </div>
        </>
      )}
    </div>
  );
}
