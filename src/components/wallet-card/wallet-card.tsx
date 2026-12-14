"use client";

import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useId, type ComponentPropsWithoutRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { block, distance, dur, ease, exitDur, follow, gesture, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";
import { RollingNumber } from "../rolling-number";

export interface WalletCardProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  /** Account name on the card, e.g. "Everyday". */
  name: string;
  /** Current balance. */
  balance: number;
  /** ISO currency code. Default "USD". */
  currency?: string;
  /** BCP 47 locale. Default "en-US". */
  locale?: string;
  /** Cardholder name, shown on the front. */
  holder: string;
  /** Last four digits. The full number is never passed in or shown. */
  last4: string;
  /** Expiry, shown on the back, e.g. "09/29". */
  expiry?: string;
  /** Small label in the corner, e.g. "Debit" or "Virtual". */
  kind?: ReactNode;
  /** Balance hidden (controlled). */
  hidden?: boolean;
  /** Balance hidden at first (uncontrolled). Default false. */
  defaultHidden?: boolean;
  /** Called when the user hides or shows the balance. */
  onHiddenChange?: (hidden: boolean) => void;
  /** Showing the back (controlled). */
  flipped?: boolean;
  /** Showing the back at first (uncontrolled). Default false. */
  defaultFlipped?: boolean;
  /** Called when the user turns the card. */
  onFlippedChange?: (flipped: boolean) => void;
}

const Eye = ({ off }: { off: boolean }) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
    <path
      d="M1.75 8s2.25-4.25 6.25-4.25S14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8Z"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <circle cx="8" cy="8" r="1.9" stroke="currentColor" strokeWidth="1.4" />
    {off && <path d="m2.5 13.5 11-11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />}
  </svg>
);

const Turn = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
    <path
      d="M13.25 6.5A5.5 5.5 0 0 0 3 5M2.75 9.5A5.5 5.5 0 0 0 13 11M3 2.5V5h2.5M13 13.5V11h-2.5"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const control =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium text-su-fg outline-none select-none " +
  "transition-colors duration-(--su-dur-fast) ease-su-standard pointer-fine:hover:bg-su-border " +
  "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg";

/**
 * A payment card you can pick up: it leans toward the pointer on a spring,
 * turns over to show its details, and hides its balance with one tap. The
 * card itself is quiet ink; the motion is the finish.
 */
export function WalletCard({
  name,
  balance,
  currency = "USD",
  locale = "en-US",
  holder,
  last4,
  expiry,
  kind,
  hidden: hiddenProp,
  defaultHidden = false,
  onHiddenChange,
  flipped: flippedProp,
  defaultFlipped = false,
  onFlippedChange,
  className,
  ...rest
}: WalletCardProps) {
  const { reduced, canHover } = useMotionPreference();
  const [hidden, setHidden] = useControllableState({ value: hiddenProp, defaultValue: defaultHidden, onChange: onHiddenChange });
  const [flipped, setFlipped] = useControllableState({ value: flippedProp, defaultValue: defaultFlipped, onChange: onFlippedChange });
  const labelId = useId();
  const backId = useId();

  // Pointer position over the card, −0.5…0.5 on each axis, smoothed by a spring.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, follow.soft);
  const sy = useSpring(py, follow.soft);
  const rotateY = useTransform(sx, (v) => v * 2 * gesture.maxTilt);
  const rotateX = useTransform(sy, (v) => -v * 2 * gesture.maxTilt);
  const tilt = canHover && !reduced;

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!tilt || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width - 0.5);
    py.set((event.clientY - box.top) / box.height - 0.5);
  };
  const settle = () => {
    px.set(0);
    py.set(0);
  };

  const fade = { duration: dur.fast, ease: ease.out };
  const blur = `blur(${distance.crossfadeBlur * 2}px)`;
  const face =
    "absolute inset-0 flex flex-col justify-between rounded-su-xl bg-su-fg p-5 text-su-bg shadow-su-md backface-hidden sm:p-6";

  return (
    <section aria-labelledby={labelId} className={cn("flex w-full max-w-sm flex-col items-center gap-3", className)} {...rest}>
      <h3 id={labelId} className="sr-only">
        {name} card ending {last4}
      </h3>
      <div className="w-full" style={{ perspective: block.perspective }} onPointerMove={onPointerMove} onPointerLeave={settle}>
        <motion.div
          data-wallet-tilt=""
          className="relative aspect-[1.586] w-full transform-3d"
          style={tilt ? { rotateX, rotateY } : undefined}
        >
          <motion.div
            data-wallet-flip=""
            data-flipped={flipped ? "" : undefined}
            className="absolute inset-0 transform-3d"
            initial={false}
            animate={reduced ? { rotateY: 0 } : { rotateY: flipped ? 180 : 0 }}
            transition={spring.layout}
          >
            {/* Front */}
            <motion.div
              className={face}
              inert={flipped}
              initial={false}
              animate={reduced ? { opacity: flipped ? 0 : 1 } : { opacity: 1 }}
              transition={fade}
            >
              <div className="flex items-start justify-between text-sm">
                <span className="font-medium">{name}</span>
                {kind && <span className="text-xs opacity-60">{kind}</span>}
              </div>
              <div>
                <p className="text-xs opacity-60">Balance</p>
                <div className="relative mt-1 h-9 text-[clamp(1.5rem,6vw,2rem)] leading-9 font-semibold tracking-[-0.02em]">
                  <AnimatePresence initial={false} mode="popLayout">
                    {hidden ? (
                      <motion.span
                        key="hidden"
                        data-wallet-balance="hidden"
                        className="absolute inset-y-0 start-0 tracking-[0.12em]"
                        initial={{ opacity: 0, filter: reduced ? "none" : blur }}
                        animate={{ opacity: 1, filter: "blur(0px)", transition: fade }}
                        exit={{ opacity: 0, filter: reduced ? "none" : blur, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
                      >
                        <span aria-hidden>••••••</span>
                        <span className="sr-only">Balance hidden</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="shown"
                        data-wallet-balance="shown"
                        className="absolute inset-y-0 start-0"
                        initial={{ opacity: 0, filter: reduced ? "none" : blur }}
                        animate={{ opacity: 1, filter: "blur(0px)", transition: fade }}
                        exit={{ opacity: 0, filter: reduced ? "none" : blur, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
                      >
                        <RollingNumber value={balance} locale={locale} format={{ style: "currency", currency }} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              <div className="flex items-end justify-between gap-3 text-sm">
                <span className="truncate opacity-80">{holder}</span>
                <span className="shrink-0 font-medium tabular-nums">
                  <span aria-hidden>•••• </span>
                  {last4}
                </span>
              </div>
            </motion.div>

            {/* Back */}
            <motion.div
              id={backId}
              data-wallet-back=""
              className={cn(face, "justify-start gap-4 px-0 sm:px-0", !reduced && "rotate-y-180")}
              inert={!flipped}
              initial={false}
              animate={reduced ? { opacity: flipped ? 1 : 0 } : { opacity: 1 }}
              transition={fade}
            >
              <div aria-hidden className="mt-2 h-9 w-full bg-[color-mix(in_oklch,var(--su-bg)_22%,transparent)]" />
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 px-5 text-sm sm:px-6">
                <dt className="opacity-60">Card</dt>
                <dd className="text-end font-medium tabular-nums">
                  <span aria-hidden>•••• •••• •••• </span>
                  <span className="sr-only">ending </span>
                  {last4}
                </dd>
                {expiry && (
                  <>
                    <dt className="opacity-60">Expires</dt>
                    <dd className="text-end font-medium tabular-nums">{expiry}</dd>
                  </>
                )}
                <dt className="opacity-60">Holder</dt>
                <dd className="truncate text-end font-medium">{holder}</dd>
              </dl>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setHidden(!hidden)}
          className={control}
        >
          <Eye off={!hidden} />
          {hidden ? "Show balance" : "Hide balance"}
        </button>
        <button
          type="button"
          onClick={() => setFlipped(!flipped)}
          className={control}
        >
          <Turn />
          {flipped ? "Show front" : "Card details"}
        </button>
      </div>
    </section>
  );
}
