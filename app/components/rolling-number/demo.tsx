"use client";

import { useState } from "react";
import { RollingNumber } from "@/components/rolling-number";
import { SegmentedControl } from "@/components/segmented-control";

type Period = "monthly" | "yearly";

const PLANS = [
  { name: "Personal", blurb: "For your own notes and drafts.", monthly: 8, yearly: 6 },
  { name: "Studio", blurb: "Shared spaces for teams up to 20.", monthly: 16, yearly: 12.5 },
] as const;

const usd: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
};

export function RollingNumberDemo() {
  const [period, setPeriod] = useState<Period>("monthly");

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-10">
      <SegmentedControl.Root
        aria-label="Billing period"
        value={period}
        onValueChange={(v) => setPeriod(v as Period)}
        className="w-64"
      >
        <SegmentedControl.Item value="monthly">Monthly</SegmentedControl.Item>
        <SegmentedControl.Item value="yearly">Yearly</SegmentedControl.Item>
      </SegmentedControl.Root>

      <div className="grid w-full gap-4 sm:grid-cols-2">
        {PLANS.map((plan) => {
          const price = plan[period];
          return (
            <article
              key={plan.name}
              className="rounded-su-xl border border-su-border bg-su-surface p-8 shadow-su-md"
            >
              <h3 className="text-lg font-semibold tracking-tight">{plan.name}</h3>
              <p className="mt-1 text-sm text-su-muted">{plan.blurb}</p>
              <p className="mt-8 flex items-baseline gap-1.5">
                <RollingNumber
                  value={price}
                  format={usd}
                  locale="en-US"
                  className="text-5xl font-semibold tracking-tight"
                />
                <span className="text-sm text-su-muted">/ month</span>
              </p>
              <p className="mt-2 text-sm text-su-muted">
                {period === "yearly" ? (
                  <>
                    Billed{" "}
                    <RollingNumber value={price * 12} format={usd} locale="en-US" /> per year
                  </>
                ) : (
                  "Billed monthly, cancel anytime"
                )}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
