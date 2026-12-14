"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { SrTable, useChartCursor } from "@/lib/chart";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, opacity, stagger } from "@/lib/motion/tokens";

export interface FunnelStage {
  label: string;
  value: number;
}

export interface FunnelChartProps extends Omit<ComponentPropsWithoutRef<"div">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  stages: FunnelStage[];
  title: string;
  format?: (v: number) => string;
}

const grouped = new Intl.NumberFormat("en");
const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 });

/**
 * Stages as centred bars that narrow as people drop off, with the step
 * conversion between each. Bars open from the centre line on first view.
 */
export function FunnelChart({ stages, title, format = (v) => grouped.format(v), className, ...rest }: FunnelChartProps) {
  const { reduced, canHover } = useMotionPreference();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const { index, setIndex, bind } = useChartCursor(stages.length);
  const top = stages[0]?.value || 1;
  const step = Math.min(stagger.loose, stagger.cap / Math.max(1, stages.length));

  return (
    <div ref={ref} className={cn("w-full", className)} {...rest}>
      <div
        role="group"
        aria-roledescription="chart"
        aria-label={`${title}. Use arrow keys to read stages.`}
        className="space-y-1 rounded-su-md outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-bg"
        {...bind}
      >
        {stages.map((s, i) => {
          const prev = stages[i - 1];
          const on = index === i;
          return (
            <div key={s.label} onPointerEnter={(e) => canHover && e.pointerType === "mouse" && setIndex(i)}>
              {prev && (
                <p aria-hidden className="py-1 text-center text-[11px] text-su-muted tabular-nums">
                  ↓ {percent.format(prev.value ? s.value / prev.value : 0)}
                </p>
              )}
              <div className="grid grid-cols-[8rem_1fr_5rem] items-center gap-4 text-sm">
                <span aria-hidden className={cn("truncate", on ? "text-su-fg" : "text-su-muted")}>
                  {s.label}
                </span>
                <div aria-hidden className="flex h-10 justify-center">
                  <motion.div
                    data-stage=""
                    className={cn("h-full rounded-su-sm", i === 0 ? "bg-su-accent" : "bg-su-fg")}
                    style={{ width: `${Math.max(1, (s.value / top) * 100)}%` }}
                    initial={false}
                    animate={{ scaleX: reduced || seen ? 1 : 0, opacity: index === null || on ? 1 : opacity.subdued }}
                    transition={{
                      scaleX: reduced ? { duration: 0 } : { duration: dur.slow, ease: ease.out, delay: seen ? i * step : 0 },
                      opacity: { duration: dur.fast, ease: ease.standard },
                    }}
                  />
                </div>
                <span aria-hidden className="text-end font-medium tabular-nums">
                  {format(s.value)}
                </span>
              </div>
            </div>
          );
        })}
        <div aria-live="polite" className="sr-only">
          {index !== null && stages[index]
            ? `${stages[index].label}: ${format(stages[index].value)}, ${percent.format(stages[index].value / top)} of ${stages[0]?.label}`
            : ""}
        </div>
      </div>
      <SrTable
        caption={title}
        columns={["Stage", "Count", "From previous"]}
        rows={stages.map((s, i) => [s.label, format(s.value), i === 0 ? "–" : percent.format(s.value / (stages[i - 1]!.value || 1))])}
      />
    </div>
  );
}
