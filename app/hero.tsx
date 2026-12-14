"use client";

import Link from "next/link";
import { useState } from "react";
import { HoldToConfirm } from "@/components/hold-to-confirm";
import { RollingNumber } from "@/components/rolling-number";
import { SegmentedControl } from "@/components/segmented-control";
import { registry } from "@/registry";
import { DemoImage } from "./components/demo-image";

const FINISHES = {
  oak: { label: "Oak", price: 1240 },
  walnut: { label: "Walnut", price: 1420 },
  ash: { label: "Ash", price: 1180 },
} as const;

type Finish = keyof typeof FINISHES;

/** A real product card built only from library components: the hero is something to use, not to look at. */
function ProductCard() {
  const [finish, setFinish] = useState<Finish>("walnut");
  const [ordered, setOrdered] = useState(false);

  return (
    <article
      aria-label="Arlo Lounge Chair"
      className="w-full max-w-[380px] rounded-su-xl border border-su-border bg-su-surface p-3 shadow-su-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-su-lg bg-su-border">
        <DemoImage name="chair" alt="Arlo lounge chair in a sunlit room" />
      </div>
      <div className="px-2 pt-5 pb-2">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-semibold tracking-tight">Arlo Lounge Chair</h2>
          <RollingNumber
            value={FINISHES[finish].price}
            locale="en-US"
            format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
            className="text-lg font-medium tabular-nums"
          />
        </div>
        <p className="mt-1 text-sm text-su-muted">Solid hardwood frame, wool upholstery. Ships in 3 weeks.</p>
        <SegmentedControl.Root
          aria-label="Finish"
          value={finish}
          onValueChange={(v) => setFinish(v as Finish)}
          className="mt-5 w-full"
        >
          {(Object.keys(FINISHES) as Finish[]).map((key) => (
            <SegmentedControl.Item key={key} value={key}>
              {FINISHES[key].label}
            </SegmentedControl.Item>
          ))}
        </SegmentedControl.Root>
        <HoldToConfirm
          className="mt-3 w-full"
          onConfirm={() => setOrdered(true)}
          confirmedLabel="Order placed"
          resetAfter={2400}
        >
          Hold to order
        </HoldToConfirm>
        <p role="status" className="sr-only">
          {ordered ? `Arlo Lounge Chair in ${FINISHES[finish].label} ordered.` : ""}
        </p>
      </div>
    </article>
  );
}

export function Hero() {
  return (
    <section className="grid items-center gap-16 py-[clamp(64px,9vw,128px)] lg:grid-cols-[1.15fr_1fr]">
      <div>
        <p className="text-sm font-medium text-su-muted">Open source · {registry.length} components</p>
        <h1 className="mt-5 text-[clamp(44px,6vw,80px)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
          Motion that answers your hand.
        </h1>
        <p className="mt-6 max-w-[30em] text-[clamp(17px,1.4vw,19px)] leading-relaxed text-pretty text-su-muted">
          React components built with Motion and Tailwind. Every one is interruptible, keyboard-ready and
          calm under reduced motion. Copy the source, it&apos;s yours.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            href="/components"
            className="inline-flex min-h-12 items-center rounded-full bg-su-fg px-6 text-[15px] font-medium text-su-bg outline-none transition-transform duration-(--su-dur-instant) ease-su-out focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg active:scale-[0.97]"
          >
            Browse components
          </Link>
          <Link
            href="#principles"
            className="inline-flex min-h-12 items-center rounded-full px-5 text-[15px] font-medium text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
          >
            How they&apos;re made
          </Link>
        </div>
      </div>
      <div className="flex flex-col items-center gap-4 lg:items-end">
        <ProductCard />
        <p className="w-full max-w-[380px] text-center text-xs text-su-muted">
          Switch the finish, then press and hold. Every part of this card is in the library.
        </p>
      </div>
    </section>
  );
}
