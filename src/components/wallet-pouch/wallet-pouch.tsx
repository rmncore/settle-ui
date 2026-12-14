"use client";

import { AnimatePresence, motion } from "motion/react";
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
import { block, dur, ease, exitDur, spring, stagger } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";
import { RollingNumber } from "../rolling-number";

export interface PouchAccount {
  id: string;
  /** Account name, e.g. "Savings". */
  name: string;
  balance: number;
  /** Last four digits, shown on the card. */
  last4?: string;
}

export interface WalletPouchProps
  extends Omit<ComponentPropsWithoutRef<"section">, "defaultValue" | "onChange"> {
  /** Accounts, back to front. Three or four fit; more stack tighter. */
  accounts: readonly PouchAccount[];
  /** Name of the wallet, used as the section's label. Default "Wallet". */
  label?: string;
  /** Selected account id, or null for the total (controlled). */
  value?: string | null;
  /** Initially selected account id (uncontrolled). Default null: the total. */
  defaultValue?: string | null;
  /** Called when the user picks an account, or picks it again to go back to the total. */
  onValueChange?: (value: string | null) => void;
  /** ISO currency code. Default "USD". */
  currency?: string;
  /** BCP 47 locale. Default "en-US". */
  locale?: string;
}

/** Card height in px; the pouch front covers all but the peeking edge. */
const CARD_H = 132;
const POUCH_H = 148;
/** How far the front card's top edge sits above the pouch while closed. */
const PEEK = 12;

/**
 * A wallet whose cards are tucked into a pouch. Hover (or press the toggle) and
 * they rise out, fanned slightly, each with its balance; pick one and the
 * pouch's total rolls to that account. Pick it again to go back to the total.
 */
export function WalletPouch({
  accounts,
  label = "Wallet",
  value: valueProp,
  defaultValue = null,
  onValueChange,
  currency = "USD",
  locale = "en-US",
  className,
  ...rest
}: WalletPouchProps) {
  const { reduced, canHover } = useMotionPreference();
  const [selected, setSelected] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const [pinned, setPinned] = useState(false);
  const [hovering, setHovering] = useState(false);
  // After an explicit "tuck away", hover can't reopen until the pointer has left.
  const [hoverBlocked, setHoverBlocked] = useState(false);
  const open = pinned || (hovering && !hoverBlocked);
  const labelId = useId();
  const cardsId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  const n = accounts.length;
  const total = useMemo(() => accounts.reduce((sum, a) => sum + a.balance, 0), [accounts]);
  const chosen = accounts.find((a) => a.id === selected) ?? null;
  const money = { style: "currency", currency } as const;
  // Fewer px per step when there are many cards, so the stack stays inside the frame.
  const rise = n > 4 ? (block.pouchRise * 4) / n : block.pouchRise;
  const frameH = POUCH_H + PEEK + n * rise + block.pouchLift + 16;

  const close = () => {
    setPinned(false);
    if (hovering) setHoverBlocked(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      close();
      toggleRef.current?.focus();
    }
  };

  return (
    <section
      aria-labelledby={labelId}
      onKeyDown={onKeyDown}
      className={cn("w-full max-w-sm", className)}
      {...rest}
    >
      <div
        data-wallet-pouch=""
        data-open={open ? "" : undefined}
        className="relative"
        style={{ height: frameH }}
        onPointerEnter={canHover ? () => setHovering(true) : undefined}
        onPointerLeave={
          canHover
            ? () => {
                setHovering(false);
                setHoverBlocked(false);
              }
            : undefined
        }
      >
        {/* Back of the pouch. */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 rounded-su-xl bg-[color-mix(in_oklch,var(--su-surface),var(--su-fg)_10%)]"
          style={{ height: POUCH_H + block.pouchPeek * 3 }}
        />

        {/* Front of the pouch: covers the cards, shows the total or the chosen account. */}
        <div
          className="absolute inset-x-0 bottom-0 flex flex-col justify-between rounded-su-xl border border-su-border bg-[color-mix(in_oklch,var(--su-surface),var(--su-fg)_4%)] p-5 shadow-su-md"
          style={{ height: POUCH_H, zIndex: n + 2 }}
        >
          {/* Stitching: a dashed hairline just inside the top edge. */}
          <span aria-hidden className="pointer-events-none absolute inset-x-3 top-2.5 border-t border-dashed border-su-border" />
          <div className="flex items-start justify-between gap-3">
            <div className="relative h-5 min-w-0 flex-1 text-sm text-su-muted">
              <h3 id={labelId} className="sr-only">
                {label}
              </h3>
              <AnimatePresence initial={false} mode="popLayout">
                <motion.p
                  key={chosen?.id ?? "total"}
                  data-pouch-caption=""
                  className="absolute inset-0 truncate"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: dur.fast, ease: ease.out } }}
                  exit={{ opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
                >
                  {chosen ? chosen.name : `${label} · ${n} ${n === 1 ? "account" : "accounts"}`}
                </motion.p>
              </AnimatePresence>
            </div>
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls={cardsId}
              onClick={() => (open ? close() : setPinned(true))}
              className={cn(
                "-me-2 -mt-2 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-su-muted outline-none",
                "transition-colors duration-(--su-dur-fast) ease-su-standard pointer-fine:hover:bg-su-border pointer-fine:hover:text-su-fg",
                "focus-visible:ring-2 focus-visible:ring-su-accent",
              )}
            >
              <span className="sr-only">{open ? "Tuck cards away" : "Show cards"}</span>
              <motion.svg
                aria-hidden
                viewBox="0 0 16 16"
                fill="none"
                className="size-4"
                initial={false}
                animate={{ rotate: open ? 180 : 0 }}
                transition={reduced ? { duration: 0 } : spring.snappy}
              >
                <path d="m4 10 4-4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </motion.svg>
            </button>
          </div>
          <div>
            <RollingNumber
              data-pouch-total=""
              value={chosen ? chosen.balance : total}
              locale={locale}
              format={money}
              className="text-[clamp(1.75rem,7vw,2.25rem)] leading-none font-semibold tracking-[-0.03em]"
            />
            <p className="mt-1.5 text-xs text-su-muted">{chosen ? "Account balance" : "Total balance"}</p>
          </div>
        </div>
        {/* After the front in DOM order, so Tab goes toggle → cards; z-index keeps them behind it. */}
        <div id={cardsId} role="group" aria-label="Accounts" data-pouch-cards="" inert={!open}>
          {accounts.map((a, i) => {
            const fromFront = n - 1 - i;
            const isChosen = a.id === selected;
            const openY = -(fromFront + 1) * rise - (isChosen ? block.pouchLift : 0);
            const closedY = -fromFront * block.pouchPeek;
            const fan = (i - (n - 1) / 2) * block.pouchFan;
            const ink = i === 0;
            return (
              <motion.button
                key={a.id}
                type="button"
                aria-pressed={isChosen}
                data-pouch-card={a.id}
                onClick={() => setSelected(isChosen ? null : a.id)}
                className={cn(
                  "absolute inset-x-3 flex cursor-pointer items-start justify-between gap-3 rounded-su-lg border px-4 py-3 text-start text-sm shadow-su-sm outline-none",
                  "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
                  ink ? "border-transparent bg-su-fg text-su-bg" : "border-su-border bg-su-surface text-su-fg",
                  isChosen && "ring-2 ring-su-accent",
                )}
                style={{
                  height: CARD_H,
                  bottom: POUCH_H + PEEK - CARD_H,
                  zIndex: i + 1,
                  // A small tonal step per card, so neighbouring edges read apart.
                  backgroundColor: ink ? undefined : `color-mix(in oklch, var(--su-surface), var(--su-fg) ${i * 4}%)`,
                }}
                initial={false}
                animate={
                  reduced
                    ? { y: openY, rotate: 0, opacity: open ? 1 : 0 }
                    : { y: open ? openY : closedY, rotate: open ? fan : 0, opacity: 1 }
                }
                transition={
                  reduced
                    ? { duration: dur.fast, ease: ease.out }
                    : { ...spring.soft, delay: (open ? fromFront : i) * stagger.tight }
                }
              >
                {/* One row: only this strip shows between cards when the pouch is open. */}
                <span className="flex min-w-0 items-baseline gap-2">
                  <span className="truncate font-medium">{a.name}</span>
                  {a.last4 && (
                    <span className="shrink-0 text-xs tabular-nums opacity-60">
                      <span aria-hidden>•• </span>
                      <span className="sr-only">ending </span>
                      {a.last4}
                    </span>
                  )}
                </span>
                <RollingNumber value={a.balance} locale={locale} format={money} className="shrink-0 font-medium" />
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
