"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { Switch } from "@/components/switch";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface Plan {
  id: string;
  name: string;
  price: string;
  /** Short line under the price, e.g. "per seat / month". */
  note?: string;
}

/** `true` (included), `false` (not included) or text (a limit, e.g. "10 GB"). */
export type FeatureValue = boolean | string;

export interface Feature {
  name: string;
  /** One value per plan, keyed by plan id. */
  values: Record<string, FeatureValue>;
}

export interface ComparisonTableProps {
  plans: Plan[];
  features: Feature[];
  caption: string;
  /** Highlighted plan (controlled). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Call to action under each plan. */
  action?: (plan: Plan, highlighted: boolean) => ReactNode;
  className?: string;
}

/** True when every plan has the same value for this feature. */
export const isSame = (f: Feature, plans: Plan[]) => plans.every((p) => f.values[p.id] === f.values[plans[0]!.id]);

const Mark = ({ v }: { v: FeatureValue }) =>
  typeof v === "string" ? (
    <span className="tabular-nums">{v}</span>
  ) : v ? (
    <>
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="mx-auto size-4">
        <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="sr-only">Included</span>
    </>
  ) : (
    <>
      <span aria-hidden className="text-su-muted">–</span>
      <span className="sr-only">Not included</span>
    </>
  );

/**
 * Plans side by side. One column is highlighted by a surface that glides to
 * whichever plan you choose; "Only differences" folds away the rows every
 * plan shares, and the rest close the gap.
 */
export function ComparisonTable({ plans, features, caption, value, defaultValue, onValueChange, action, className }: ComparisonTableProps) {
  const [current, setCurrent] = useControllableState({ value, defaultValue: defaultValue ?? plans[0]?.id ?? "", onChange: onValueChange });
  const [diffOnly, setDiffOnly] = useState(false);
  const { reduced } = useMotionPreference();
  const group = useId();
  const rows = diffOnly ? features.filter((f) => !isSame(f, plans)) : features;
  const col = plans.findIndex((p) => p.id === current);
  const layout = reduced ? false : ("position" as const);

  return (
    <div className={cn("w-full", className)}>
      <label className="mb-4 flex w-max cursor-pointer items-center gap-3 text-sm">
        <Switch checked={diffOnly} onCheckedChange={setDiffOnly} aria-label="Only differences" />
        <span aria-hidden>Only differences</span>
      </label>
      <div className="relative overflow-x-auto">
        <LayoutGroup id={group}>
          <table className="relative w-full min-w-[36rem] table-fixed border-collapse text-sm">
            <caption className="sr-only">{caption}</caption>
            <colgroup>
              <col className="w-[34%]" />
              {plans.map((p) => (
                <col key={p.id} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <td />
                {plans.map((p, i) => (
                  <th key={p.id} scope="col" className="relative px-3 pt-5 pb-4 text-center align-top font-normal">
                    {i === col && (
                      <motion.div
                        layoutId="su-compare-highlight"
                        aria-hidden
                        className="absolute inset-x-1 top-0 -bottom-[999px] -z-10 rounded-t-su-lg bg-su-surface shadow-su-sm ring-1 ring-su-border"
                        transition={reduced ? { duration: 0 } : spring.layout}
                      />
                    )}
                    <span className="block font-semibold">{p.name}</span>
                    <span className="mt-1 block text-xl font-semibold tracking-tight tabular-nums">{p.price}</span>
                    {p.note && <span className="block text-xs text-su-muted">{p.note}</span>}
                    <button
                      type="button"
                      aria-pressed={i === col}
                      aria-label={`Compare ${p.name}`}
                      onClick={() => setCurrent(p.id)}
                      className={cn(
                        "mt-3 min-h-9 cursor-pointer rounded-full px-3 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-su-accent",
                        i === col ? "bg-su-fg text-su-bg" : "text-su-muted hover:text-su-fg",
                      )}
                    >
                      {i === col ? "Selected" : "Compare"}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {rows.map((f) => (
                  <motion.tr
                    key={f.name}
                    layout={layout}
                    data-feature={f.name}
                    className="border-t border-su-border"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: dur.base, ease: ease.out } }}
                    exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
                    transition={spring.layout}
                  >
                    <th scope="row" className="h-12 pe-4 text-start font-normal text-su-muted">
                      {f.name}
                    </th>
                    {plans.map((p, i) => (
                      <td key={p.id} className={cn("h-12 px-3 text-center", i === col ? "text-su-fg" : "text-su-muted")}>
                        <Mark v={f.values[p.id] ?? false} />
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </AnimatePresence>
              {action && (
                <tr className="border-t border-su-border">
                  <td />
                  {plans.map((p, i) => (
                    <td key={p.id} className="px-3 py-5 text-center">
                      {action(p, i === col)}
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </LayoutGroup>
      </div>
    </div>
  );
}
