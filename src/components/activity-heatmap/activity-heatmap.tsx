"use client";

import { useInView } from "motion/react";
import { useRef, type ComponentPropsWithoutRef, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { useChartCursor } from "@/lib/chart";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { stagger } from "@/lib/motion/tokens";

export interface ActivityDay {
  /** ISO date, `YYYY-MM-DD`. Days must be consecutive, oldest first. */
  date: string;
  count: number;
}

export interface ActivityHeatmapProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  days: ActivityDay[];
  title: string;
  /** Noun for counts. Default `(n) => n === 1 ? "contribution" : "contributions"`. */
  noun?: (n: number) => string;
}

/** Share of the accent for each intensity level (0 = no activity). */
const LEVELS = [0, 25, 50, 75, 100];
const dayFmt = new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const monthFmt = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });

export function levelOf(count: number, max: number): number {
  if (count <= 0 || max <= 0) return 0;
  return Math.min(4, Math.ceil((count / max) * 4));
}

/**
 * A year (or any run of days) as a grid of weeks. Cells fade in column by
 * column on first view. Point at a day, or arrow through it (Left/Right by
 * week, Up/Down by day), to read it.
 */
export function ActivityHeatmap({ days, title, noun = (n) => (n === 1 ? "contribution" : "contributions"), className, ...rest }: ActivityHeatmapProps) {
  const { reduced, canHover } = useMotionPreference();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  // Pad the start so the first column begins on Sunday.
  const lead = days[0] ? new Date(`${days[0].date}T00:00:00Z`).getUTCDay() : 0;
  const cells: (ActivityDay | null)[] = [...Array<null>(lead).fill(null), ...days];
  const weeks = Math.ceil(cells.length / 7);
  const max = Math.max(0, ...days.map((d) => d.count));
  const total = days.reduce((s, d) => s + d.count, 0);
  const { index, setIndex, bind } = useChartCursor(cells.length, { step: 7, rowStep: 1 });
  const active = index !== null ? cells[index] : null;
  const perCol = Math.min(stagger.tight / 2, stagger.cap / Math.max(1, weeks));
  const readout = (d: ActivityDay) => `${dayFmt.format(new Date(`${d.date}T00:00:00Z`))}: ${d.count} ${noun(d.count)}`;

  // Month labels at the first column whose first real day starts a month.
  const months: { col: number; label: string }[] = [];
  for (let c = 0; c < weeks; c++) {
    const d = cells.slice(c * 7, c * 7 + 7).find((x) => x && x.date.endsWith("-01")) ?? (c === 0 ? cells.find(Boolean) : null);
    if (d) months.push({ col: c, label: monthFmt.format(new Date(`${d.date}T00:00:00Z`)) });
  }

  return (
    <div ref={ref} className={cn("w-full", className)} {...rest}>
      <div className="overflow-x-auto pb-1">
        <div className="inline-block min-w-full">
          <div aria-hidden className="relative mb-1.5 h-4 text-[11px] text-su-muted" style={{ width: `${weeks * 14}px` }}>
            {months.map((m) => (
              <span key={`${m.col}-${m.label}`} className="absolute" style={{ insetInlineStart: m.col * 14 }}>
                {m.label}
              </span>
            ))}
          </div>
          <div
            role="group"
            aria-roledescription="heatmap"
            aria-label={`${title}: ${total} ${noun(total)}. Use arrow keys to read days.`}
            className="grid w-max grid-flow-col grid-rows-7 gap-[3px] rounded-su-sm outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-bg"
            {...bind}
          >
            {cells.map((d, i) => {
              const col = Math.floor(i / 7);
              const level = d ? levelOf(d.count, max) : 0;
              const style: CSSProperties = {
                background: d
                  ? level === 0
                    ? "var(--su-border)"
                    : `color-mix(in oklch, var(--su-accent) ${LEVELS[level]}%, var(--su-border))`
                  : "transparent",
                opacity: reduced || seen ? 1 : 0,
                transitionDelay: seen && !reduced ? `${col * perCol}s` : "0s",
              };
              return (
                <div
                  key={d?.date ?? `pad-${i}`}
                  data-level={d ? level : undefined}
                  aria-hidden
                  onPointerEnter={(e) => d && canHover && e.pointerType === "mouse" && setIndex(i)}
                  className={cn(
                    "size-[11px] rounded-[3px] transition-opacity duration-(--su-dur-slow) ease-su-out",
                    index === i && d && "ring-2 ring-su-fg ring-offset-1 ring-offset-su-bg",
                  )}
                  style={style}
                />
              );
            })}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-4 text-xs text-su-muted">
        <p aria-live="polite" className="min-h-4 tabular-nums">
          {active ? readout(active) : `${total} ${noun(total)}`}
        </p>
        <div aria-hidden className="flex items-center gap-1">
          Less
          {LEVELS.map((l, i) => (
            <span
              key={l}
              className="size-[11px] rounded-[3px]"
              style={{ background: i === 0 ? "var(--su-border)" : `color-mix(in oklch, var(--su-accent) ${l}%, var(--su-border))` }}
            />
          ))}
          More
        </div>
      </div>
    </div>
  );
}
