"use client";

import { AnimatePresence, motion } from "motion/react";
import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, stagger } from "@/lib/motion/tokens";
import { RollingNumber } from "../rolling-number";

export type PaymentState = "processing" | "succeeded" | "failed";

export interface PaymentDetail {
  label: string;
  value: ReactNode;
}

export interface PaymentStatusProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  /** Where the payment is (you drive it). */
  status: PaymentState;
  /** Amount charged. */
  amount: number;
  /** ISO currency code. Default "USD". */
  currency?: string;
  /** BCP 47 locale. Default "en-US". */
  locale?: string;
  /** Who is paid, e.g. "Northwind Coffee". */
  payee?: ReactNode;
  /** Receipt rows revealed on success, e.g. date, method, reference. */
  details?: readonly PaymentDetail[];
  /** Why it failed, shown on failure. */
  errorMessage?: ReactNode;
  /** Headline per state. */
  titles?: Partial<Record<PaymentState, string>>;
  /** Actions per state, e.g. { succeeded: <Button>Done</Button>, failed: <Button>Try again</Button> }. */
  actions?: Partial<Record<PaymentState, ReactNode>>;
}

const DEFAULT_TITLES: Record<PaymentState, string> = {
  processing: "Processing payment",
  succeeded: "Payment complete",
  failed: "Payment didn't go through",
};

/** Ring circumference proportion the processing arc covers. */
const ARC = 0.28;

function Mark({ status, reduced }: { status: PaymentState; reduced: boolean }) {
  // Reduced motion: marks are whole at once (the first render may have set pathLength 0) and fade.
  const draw = (delay = 0) =>
    reduced ? { duration: dur.fast, pathLength: { duration: 0 } } : { duration: dur.slow, ease: ease.out, delay };
  return (
    <div
      aria-hidden
      data-payment-mark={status}
      className={cn(
        "relative grid size-14 place-items-center rounded-full transition-colors duration-(--su-dur-base) ease-su-standard",
        status === "succeeded" ? "bg-su-accent text-su-accent-fg" : "bg-su-border text-su-fg",
      )}
    >
      <svg viewBox="0 0 56 56" fill="none" className="absolute inset-0 size-14 -rotate-90">
        {/* Processing: a short arc that turns. Success: the arc closes into a ring before the tick. */}
        <motion.circle
          cx="28"
          cy="28"
          r="26"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className={cn(
            "origin-center",
            status === "processing" && !reduced && "animate-[su-spin_var(--su-dur-spin)_linear_infinite]",
          )}
          initial={false}
          animate={{
            pathLength: status === "processing" ? ARC : status === "succeeded" ? 1 : 0,
            opacity: status === "failed" ? 0 : status === "succeeded" ? 0.35 : 1,
          }}
          transition={draw()}
        />
      </svg>
      <svg viewBox="0 0 24 24" fill="none" className="relative size-6">
        <motion.path
          d="m6 12.5 4 4 8-9"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={reduced ? { pathLength: 1, opacity: status === "succeeded" ? 1 : 0 } : { pathLength: status === "succeeded" ? 1 : 0, opacity: status === "succeeded" ? 1 : 0 }}
          transition={draw(status === "succeeded" ? dur.fast : 0)}
        />
        <motion.path
          d="M8 8l8 8M16 8l-8 8"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          initial={false}
          animate={reduced ? { pathLength: 1, opacity: status === "failed" ? 1 : 0 } : { pathLength: status === "failed" ? 1 : 0, opacity: status === "failed" ? 1 : 0 }}
          transition={draw()}
        />
      </svg>
    </div>
  );
}

/**
 * One surface for the life of a payment. The turning arc closes into a ring
 * and draws a tick on success (then the receipt rows fill in, one after
 * another), or gives way to a cross and the reason on failure. Every state
 * shares one footprint, so nothing around it moves.
 */
export function PaymentStatus({
  status,
  amount,
  currency = "USD",
  locale = "en-US",
  payee,
  details = [],
  errorMessage,
  titles,
  actions,
  className,
  ...rest
}: PaymentStatusProps) {
  const { reduced } = useMotionPreference();
  const title = titles?.[status] ?? DEFAULT_TITLES[status];
  const fade = { duration: dur.base, ease: ease.out };
  const out = { duration: exitDur(dur.fast), ease: ease.out };
  const blur = `blur(${distance.crossfadeBlur}px)`;

  // Grid layers sharing one cell: the card is as tall as its tallest state.
  const layer = "col-start-1 row-start-1";

  return (
    <section
      aria-label={title}
      aria-busy={status === "processing" || undefined}
      data-status={status}
      className={cn(
        "w-full max-w-sm rounded-su-xl border border-su-border bg-su-surface p-6 text-center shadow-su-sm sm:p-8",
        className,
      )}
      {...rest}
    >
      <div className="flex justify-center">
        <Mark status={status} reduced={reduced} />
      </div>

      <div className="mt-5 grid">
        {(Object.keys(DEFAULT_TITLES) as PaymentState[]).map((s) => (
          <span key={s} aria-hidden data-payment-reserve="" className={cn(layer, "invisible text-lg font-semibold")}>
            {titles?.[s] ?? DEFAULT_TITLES[s]}
          </span>
        ))}
        <AnimatePresence initial={false} mode="popLayout">
          <motion.h3
            key={status}
            className={cn(layer, "text-lg font-semibold tracking-[-0.01em]")}
            initial={reduced ? { opacity: 0 } : { opacity: 0, filter: blur }}
            animate={{ opacity: 1, filter: "blur(0px)", transition: fade }}
            exit={{ opacity: 0, filter: reduced ? "none" : blur, transition: out }}
          >
            {title}
          </motion.h3>
        </AnimatePresence>
      </div>
      <RollingNumber
        value={amount}
        locale={locale}
        format={{ style: "currency", currency }}
        className="mt-1 block text-3xl font-semibold tracking-[-0.03em]"
      />
      {payee && <p className="mt-1 text-sm text-su-muted">to {payee}</p>}

      <div className="mt-6 grid text-start text-sm">
        {/* Receipt: labels always present; values fill in once the payment succeeds. */}
        <motion.dl
          className={cn(layer, "flex flex-col border-t border-su-border")}
          initial={false}
          animate={{ opacity: status === "failed" ? 0 : 1 }}
          transition={status === "failed" ? out : fade}
          inert={status === "failed"}
        >
          {details.map((d, i) => (
            <div key={d.label} data-payment-detail="" className="flex min-h-10 items-center justify-between gap-4 border-b border-su-border">
              <dt className="text-su-muted">{d.label}</dt>
              <dd className="relative grid min-w-0 justify-items-end">
                <span
                  aria-hidden
                  className={cn(
                    layer,
                    "h-3 w-20 self-center rounded-full bg-su-border transition-opacity duration-(--su-dur-fast) ease-su-standard",
                    status === "succeeded" ? "opacity-0" : "opacity-100",
                  )}
                />
                <motion.span
                  className={cn(layer, "truncate font-medium")}
                  initial={false}
                  animate={
                    status === "succeeded"
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: reduced ? 0 : distance.charRise }
                  }
                  transition={
                    status === "succeeded"
                      ? { ...fade, delay: reduced ? 0 : dur.base + i * stagger.base }
                      : { duration: 0 }
                  }
                >
                  {status === "succeeded" ? d.value : <span className="sr-only">Pending</span>}
                </motion.span>
              </dd>
            </div>
          ))}
        </motion.dl>

        {/* Failure reason, in the same cell. */}
        <motion.div
          className={cn(layer, "flex flex-col items-center justify-center rounded-su-lg bg-su-bg p-4 text-center")}
          initial={false}
          animate={{ opacity: status === "failed" ? 1 : 0, y: status === "failed" || reduced ? 0 : distance.charRise }}
          transition={status === "failed" ? { ...fade, delay: reduced ? 0 : dur.fast } : out}
          inert={status !== "failed"}
          aria-hidden={status !== "failed" || undefined}
        >
          <p className="text-su-muted">{errorMessage ?? "Your card wasn't charged."}</p>
        </motion.div>
      </div>

      <div className="mt-6 grid min-h-11">
        {(["processing", "succeeded", "failed"] as const).map((s) => (
          <motion.div
            key={s}
            className={cn(layer, "flex justify-center gap-2 [&>*]:flex-1")}
            initial={false}
            animate={{ opacity: status === s ? 1 : 0 }}
            transition={status === s ? { ...fade, delay: reduced ? 0 : dur.fast } : out}
            inert={status !== s}
            aria-hidden={status !== s || undefined}
          >
            {actions?.[s]}
          </motion.div>
        ))}
      </div>

      <span role="status" className="sr-only">
        {title}
      </span>
    </section>
  );
}
