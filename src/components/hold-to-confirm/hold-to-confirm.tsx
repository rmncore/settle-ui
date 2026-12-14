"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, scale } from "@/lib/motion/tokens";

export interface HoldToConfirmProps
  extends Omit<
    ComponentPropsWithoutRef<"button">,
    "children" | "type" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
  > {
  /** Called once when the user holds for the full duration. */
  onConfirm: () => void;
  /** The idle label. */
  children: ReactNode;
  /** The label shown after confirming. */
  confirmedLabel?: ReactNode;
  /** Seconds the user must hold. Defaults to `dur.hold`. */
  holdDuration?: number;
  /** Milliseconds before returning to rest after confirming; `null` stays confirmed. */
  resetAfter?: number | null;
}

const HOLD_KEYS = new Set([" ", "Enter"]);

/**
 * Press and hold to confirm a destructive action. The fill is linear and
 * user-paced; releasing drains it quickly from wherever it is.
 */
export function HoldToConfirm({
  onConfirm,
  children,
  confirmedLabel = "Done",
  holdDuration = dur.hold,
  resetAfter = 2000,
  disabled,
  className,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  onBlur,
  onContextMenu,
  "aria-describedby": describedBy,
  ...rest
}: HoldToConfirmProps) {
  const { reduced } = useMotionPreference();
  const [confirmed, setConfirmed] = useState(false);
  const hintId = useId();

  const progress = useMotionValue(0);
  const press = useMotionValue(1);
  const rtl = useRef(false);
  const holding = useRef(false);
  const confirmedRef = useRef(false);
  const fill = useRef<AnimationPlaybackControls | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Wipe from the inline-start edge. Direction is read at press time.
  const clipPath = useTransform(progress, (p) => {
    const hidden = `${(1 - p) * 100}%`;
    return rtl.current ? `inset(0 0 0 ${hidden})` : `inset(0 ${hidden} 0 0)`;
  });

  const onConfirmRef = useRef(onConfirm);
  useEffect(() => {
    onConfirmRef.current = onConfirm;
  }, [onConfirm]);

  useEffect(() => {
    if (!confirmed || resetAfter === null) return;
    const id = window.setTimeout(() => {
      confirmedRef.current = false;
      setConfirmed(false);
      fill.current = animate(progress, 0, { duration: reduced ? dur.fast : dur.base, ease: ease.out });
    }, resetAfter);
    return () => window.clearTimeout(id);
  }, [confirmed, resetAfter, progress, reduced]);

  useEffect(() => () => fill.current?.stop(), []);

  const start = () => {
    if (disabled || holding.current || confirmedRef.current) return;
    holding.current = true;
    const el = buttonRef.current;
    rtl.current = el ? getComputedStyle(el).direction === "rtl" : false;
    if (!reduced) animate(press, scale.press, { duration: dur.instant, ease: ease.out });
    const remaining = holdDuration * (1 - progress.get());
    fill.current = animate(progress, 1, {
      duration: remaining,
      ease: "linear",
      onComplete: () => {
        if (confirmedRef.current) return;
        confirmedRef.current = true;
        holding.current = false;
        animate(press, 1, { duration: dur.fast, ease: ease.out });
        setConfirmed(true);
        onConfirmRef.current();
      },
    });
  };

  const release = () => {
    if (!holding.current) return;
    holding.current = false;
    animate(press, 1, { duration: dur.fast, ease: ease.out });
    if (confirmedRef.current) return;
    fill.current = animate(progress, 0, {
      duration: dur.base * progress.get(),
      ease: ease.out,
    });
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented || event.button !== 0 || !event.isPrimary) return;
    start();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !HOLD_KEYS.has(event.key)) return;
    // Stop the native click Enter/Space would send; holding is the only activation.
    event.preventDefault();
    if (!event.repeat) start();
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyUp?.(event);
    if (!HOLD_KEYS.has(event.key)) return;
    event.preventDefault();
    release();
  };

  const labelTransition = reduced
    ? { duration: dur.fast, ease: ease.out }
    : { duration: dur.base, ease: ease.out };
  const blurOut = reduced ? undefined : `blur(${distance.crossfadeBlur}px)`;

  const label = (current: boolean) => (
    <span className="inline-grid">
      <AnimatePresence initial={false}>
        <motion.span
          key={current ? "confirmed" : "idle"}
          className="col-start-1 row-start-1"
          initial={{ opacity: 0, filter: blurOut }}
          animate={{ opacity: 1, filter: reduced ? undefined : "blur(0px)" }}
          exit={{ opacity: 0, filter: blurOut }}
          transition={labelTransition}
        >
          {current ? confirmedLabel : children}
        </motion.span>
      </AnimatePresence>
      {/* Reserve the width of the wider label so the button never resizes. */}
      <span aria-hidden className="invisible col-start-1 row-start-1">
        {children}
      </span>
      <span aria-hidden className="invisible col-start-1 row-start-1">
        {confirmedLabel}
      </span>
    </span>
  );

  return (
    <>
      <motion.button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-describedby={describedBy ? `${hintId} ${describedBy}` : hintId}
        data-state={confirmed ? "confirmed" : "idle"}
        style={{ scale: press }}
        onPointerDown={handlePointerDown}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          if (event.isPrimary) release();
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          if (event.isPrimary) release();
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          if (event.isPrimary) release();
        }}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={(event) => {
          onBlur?.(event);
          release();
        }}
        onContextMenu={(event) => {
          onContextMenu?.(event);
          event.preventDefault();
        }}
        className={cn(
          "relative isolate inline-flex min-h-11 cursor-pointer items-center justify-center overflow-hidden",
          "rounded-full border border-su-border bg-su-surface px-6 text-sm font-medium text-su-fg shadow-su-sm",
          "touch-manipulation select-none outline-none [-webkit-touch-callout:none]",
          "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
          "disabled:cursor-not-allowed disabled:opacity-40",
          className,
        )}
        {...rest}
      >
        {label(confirmed)}
        <motion.span
          aria-hidden
          data-hold-fill=""
          className="absolute inset-0 flex items-center justify-center bg-su-fg px-6 text-su-bg"
          // Always set both so switching preference never leaves a stale value behind.
          style={reduced ? { opacity: progress, clipPath: "none" } : { opacity: 1, clipPath }}
        >
          {label(confirmed)}
        </motion.span>
      </motion.button>
      <span id={hintId} className="sr-only">
        Press and hold to confirm
      </span>
      <span role="status" className="sr-only">
        {confirmed ? confirmedLabel : ""}
      </span>
    </>
  );
}
