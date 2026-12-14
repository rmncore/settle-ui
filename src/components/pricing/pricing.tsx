"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useMemo, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";
import { Button } from "../button";
import { RollingNumber } from "../rolling-number";
import { SegmentedControl } from "../segmented-control";

export type Billing = "monthly" | "yearly";

export interface PricingPlan {
  id: string;
  name: string;
  /** One line on who it's for. */
  description?: string;
  /** Price per month on each billing period. Yearly is the monthly equivalent. */
  price: { monthly: number; yearly: number };
  /** What's included. The first line may be "Everything in X, plus:". */
  features: readonly string[];
  /** Call-to-action label. */
  cta: string;
  /** Called when the CTA is pressed, with the current billing period. */
  onSelect?: (billing: Billing) => void;
  /** The plan to steer people toward: accent CTA and a "Most popular" tag. One at most. */
  featured?: boolean;
}

export interface PricingProps extends Omit<ComponentPropsWithoutRef<"section">, "title" | "defaultValue" | "onChange"> {
  /** Heading over the plans. */
  title?: ReactNode;
  /** Plans, cheapest first. */
  plans: readonly PricingPlan[];
  /** Billing period (controlled). */
  value?: Billing;
  /** Initial billing period (uncontrolled). Default "yearly". */
  defaultValue?: Billing;
  /** Called when the user switches billing period. */
  onValueChange?: (value: Billing) => void;
  /** ISO currency code. Default "USD". */
  currency?: string;
  /** BCP 47 locale. Default "en-US". */
  locale?: string;
  /** Tag text for the featured plan. Default "Most popular". */
  featuredLabel?: string;
}

/** The largest yearly saving across plans, as a whole percentage (0 when none). */
export function maxSaving(plans: readonly PricingPlan[]) {
  let best = 0;
  for (const p of plans) {
    if (p.price.monthly > 0) best = Math.max(best, 1 - p.price.yearly / p.price.monthly);
  }
  return Math.round(best * 100);
}

const Check = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="mt-0.5 size-4 shrink-0 text-su-accent">
    <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Plans side by side with a monthly/yearly switch. Switching glides the
 * switch, rolls only the digits that change in each price, and swaps the
 * billing line underneath in place. Nothing else on the page moves.
 */
export function Pricing({
  title,
  plans,
  value: valueProp,
  defaultValue = "yearly",
  onValueChange,
  currency = "USD",
  locale = "en-US",
  featuredLabel = "Most popular",
  className,
  ...rest
}: PricingProps) {
  const [billing, setBilling] = useControllableState<Billing>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const { reduced } = useMotionPreference();
  const titleId = useId();
  const saving = maxSaving(plans);
  const money = useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }),
    [locale, currency],
  );
  const priceFormat = useMemo(() => ({ style: "currency", currency, maximumFractionDigits: 0 }) as const, [currency]);

  const swap = {
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: distance.charRise },
    animate: { opacity: 1, y: 0, transition: { duration: dur.fast, ease: ease.out } },
    exit: { opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } },
  };

  return (
    <section aria-labelledby={title ? titleId : undefined} aria-label={title ? undefined : "Pricing"} className={cn("w-full", className)} {...rest}>
      <div className="flex flex-col items-center gap-6 text-center">
        {title && (
          <h2 id={titleId} className="text-[clamp(1.75rem,4vw,2.5rem)] leading-tight font-semibold tracking-[-0.03em]">
            {title}
          </h2>
        )}
        <SegmentedControl.Root aria-label="Billing period" value={billing} onValueChange={(v) => setBilling(v as Billing)}>
          <SegmentedControl.Item value="monthly" className="px-4">
            Monthly
          </SegmentedControl.Item>
          <SegmentedControl.Item value="yearly" className="gap-2 px-4">
            Yearly
            {saving > 0 && (
              <>
                <span
                  aria-hidden
                  className="rounded-full bg-[color-mix(in_oklch,var(--su-accent)_14%,transparent)] px-1.5 py-px text-[11px] font-semibold text-su-accent"
                >
                  −{saving}%
                </span>
                <span className="sr-only">, save {saving}%</span>
              </>
            )}
          </SegmentedControl.Item>
        </SegmentedControl.Root>
      </div>

      <ul className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(100%,16.5rem),1fr))] gap-4">
        {plans.map((plan) => {
          const price = plan.price[billing];
          const yearlyTotal = plan.price.yearly * 12;
          const line =
            price === 0
              ? "Free forever"
              : billing === "yearly"
                ? `per month, ${money.format(yearlyTotal)} billed yearly`
                : "per month, billed monthly";
          return (
            <li
              key={plan.id}
              data-plan={plan.id}
              data-featured={plan.featured ? "" : undefined}
              aria-labelledby={`${titleId}-${plan.id}`}
              className={cn(
                "relative flex flex-col rounded-su-xl border bg-su-surface p-6 text-start shadow-su-sm",
                plan.featured ? "border-su-accent ring-1 ring-su-accent" : "border-su-border",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 id={`${titleId}-${plan.id}`} className="text-base font-semibold">
                  {plan.name}
                </h3>
                {plan.featured && (
                  <span className="rounded-full bg-su-accent px-2 py-0.5 text-[11px] font-semibold text-su-accent-fg">
                    {featuredLabel}
                  </span>
                )}
              </div>
              {plan.description && <p className="mt-1 text-sm text-su-muted">{plan.description}</p>}

              <div className="mt-6">
                <RollingNumber
                  data-plan-price=""
                  value={price}
                  locale={locale}
                  format={priceFormat}
                  className="text-[2.75rem] leading-none font-semibold tracking-[-0.04em]"
                />
                {/* Reserved line: the billing note swaps in place. */}
                <div className="relative mt-2 h-5 text-sm text-su-muted">
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.p key={line} data-plan-billing="" className="absolute inset-0 truncate" {...swap}>
                      {line}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              <Button
                variant={plan.featured ? "accent" : "secondary"}
                className="mt-6 w-full"
                onClick={() => plan.onSelect?.(billing)}
              >
                {plan.cta}
              </Button>

              <ul className="mt-6 flex flex-col gap-2.5 border-t border-su-border pt-6 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <Check />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
