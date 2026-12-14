"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, opacity, spring } from "@/lib/motion/tokens";
import { RollingNumber } from "../rolling-number";

export interface EarningsPoint {
  /** Short axis label, e.g. "Mon". */
  label: string;
  /** Full label shown and announced while this point is selected, e.g. "Monday, Dec 7". */
  description?: string;
  /** Amount earned. */
  value: number;
}

export interface EarningsProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  /** Card title. */
  title: ReactNode;
  /** Line under the title, e.g. the date span. */
  caption?: ReactNode;
  /** One bar per point, oldest first. */
  points: readonly EarningsPoint[];
  /** Label under the headline while no bar is selected. Default "Total". */
  totalLabel?: string;
  /** Change vs the previous period as a fraction, e.g. 0.12 for +12%. */
  delta?: number;
  /** ISO currency code. Default "USD". */
  currency?: string;
  /** BCP 47 locale. Default "en-US". */
  locale?: string;
}

/**
 * An earnings card whose headline answers your hand: scrub across the bars (or
 * arrow through them) and the total rolls to that day's amount, with a column
 * highlight gliding behind the bar. Let go and it rolls back to the total.
 */
export function Earnings({
  title,
  caption,
  points,
  totalLabel = "Total",
  delta,
  currency = "USD",
  locale = "en-US",
  className,
  ...rest
}: EarningsProps) {
  const { reduced } = useMotionPreference();
  const titleId = useId();
  const plotRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [rtl, setRtl] = useState(false);

  useLayoutEffect(() => {
    if (plotRef.current) setRtl(getComputedStyle(plotRef.current).direction === "rtl");
  }, []);

  const n = points.length;
  const total = useMemo(() => points.reduce((sum, p) => sum + p.value, 0), [points]);
  const max = useMemo(() => Math.max(0, ...points.map((p) => p.value)), [points]);
  const money = useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }),
    [locale, currency],
  );
  const pct = useMemo(
    () => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }),
    [locale],
  );
  const current = active === null ? null : points[active];
  const headline = current ? current.value : total;
  const headlineLabel = current ? (current.description ?? current.label) : totalLabel;

  const pick = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width === 0 || n === 0) return;
    let t = (event.clientX - box.left) / box.width;
    if (rtl) t = 1 - t;
    setActive(Math.min(n - 1, Math.max(0, Math.floor(t * n))));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (n === 0) return;
    const from = active ?? n - 1;
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    let next: number | null;
    switch (event.key) {
      case forward:
      case "ArrowUp":
        next = Math.min(n - 1, from + 1);
        break;
      case back:
      case "ArrowDown":
        next = Math.max(0, from - 1);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = n - 1;
        break;
      case "Escape":
        next = null;
        break;
      default:
        return;
    }
    event.preventDefault();
    setActive(next);
  };

  const glide = reduced ? { duration: 0 } : spring.snappy;
  const fade = { duration: dur.fast, ease: ease.out };
  const valueText = (i: number) => {
    const p = points[i];
    return p ? `${p.description ?? p.label}: ${money.format(p.value)}` : "";
  };

  return (
    <section
      aria-labelledby={titleId}
      className={cn("w-full rounded-su-xl border border-su-border bg-su-surface p-6 shadow-su-sm", className)}
      {...rest}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 id={titleId} className="text-sm font-medium text-su-muted">
            {title}
          </h3>
          {caption && <p className="mt-0.5 text-xs text-su-muted">{caption}</p>}
        </div>
        {delta !== undefined && (
          <span
            data-trend={delta >= 0 ? "up" : "down"}
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ring-1 ring-su-border",
              delta >= 0 ? "text-su-fg" : "text-su-muted",
            )}
          >
            <span aria-hidden>
              {delta >= 0 ? "↑" : "↓"} {pct.format(Math.abs(delta))}
            </span>
            <span className="sr-only">
              {delta >= 0 ? "up" : "down"} {pct.format(Math.abs(delta))} from the previous period
            </span>
          </span>
        )}
      </div>

      <div className="mt-4">
        <RollingNumber
          data-earnings-headline=""
          value={headline}
          format={{ style: "currency", currency, maximumFractionDigits: 0 }}
          locale={locale}
          className="text-[clamp(2rem,6vw,2.75rem)] leading-none font-semibold tracking-[-0.03em]"
        />
        {/* Reserved line: the label swaps without moving the chart. */}
        <div className="relative mt-2 h-5 text-sm text-su-muted">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.p
              key={headlineLabel}
              data-earnings-label=""
              className="absolute inset-x-0 top-0 truncate"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: fade }}
              exit={{ opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
            >
              {headlineLabel}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {n === 0 ? (
        <p className="mt-6 grid h-36 place-items-center rounded-su-lg border border-dashed border-su-border text-sm text-su-muted">
          No earnings in this period
        </p>
      ) : (
        <>
          <div
            ref={plotRef}
            role="slider"
            tabIndex={0}
            aria-label="Earnings by day"
            aria-valuemin={0}
            aria-valuemax={n - 1}
            aria-valuenow={active ?? n - 1}
            aria-valuetext={active === null ? `${totalLabel}: ${money.format(total)}` : valueText(active)}
            data-earnings-plot=""
            onPointerMove={pick}
            onPointerDown={pick}
            onPointerLeave={() => setActive(null)}
            onPointerCancel={() => setActive(null)}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            className={cn(
              "relative mt-6 flex h-36 touch-pan-y items-end rounded-su-md outline-none select-none",
              "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-surface",
            )}
          >
            {/* Column highlight: one surface that glides between bars. */}
            <motion.div
              aria-hidden
              data-earnings-highlight=""
              className="pointer-events-none absolute inset-y-0 start-0 rounded-su-sm bg-su-border"
              style={{ width: `${100 / n}%` }}
              initial={false}
              animate={{
                x: `${(rtl ? -1 : 1) * (active ?? n - 1) * 100}%`,
                opacity: active === null ? 0 : 1,
              }}
              transition={{ x: active === null ? { duration: 0 } : glide, opacity: fade }}
            />
            {points.map((p, i) => (
              <div key={`${p.label}-${i}`} aria-hidden className="relative flex h-full flex-1 items-end justify-center">
                <div
                  data-earnings-bar=""
                  data-active={active === i ? "" : undefined}
                  className={cn(
                    "w-[62%] max-w-7 rounded-t-[5px] rounded-b-[2px] bg-su-accent",
                    "transition-opacity duration-(--su-dur-fast) ease-su-standard",
                  )}
                  style={{
                    height: max === 0 ? 2 : `max(2px, ${(p.value / max) * 88}%)`,
                    opacity: active === null || active === i ? 1 : opacity.subdued,
                  }}
                />
              </div>
            ))}
          </div>
          <div aria-hidden className="mt-2 flex">
            {points.map((p, i) => (
              <span
                key={`${p.label}-${i}`}
                className={cn(
                  "flex-1 text-center text-[11px] tabular-nums transition-colors duration-(--su-dur-fast) ease-su-standard",
                  active === i ? "font-medium text-su-fg" : "text-su-muted",
                )}
              >
                {p.label}
              </span>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
