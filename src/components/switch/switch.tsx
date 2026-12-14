"use client";

import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  useVelocity,
} from "motion/react";
import {
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { gesture, spring, stretch } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface SwitchProps
  extends Omit<
    ComponentPropsWithoutRef<"button">,
    | "role"
    | "type"
    | "value"
    | "defaultValue"
    | "onChange"
    | "onDrag"
    | "onDragStart"
    | "onDragEnd"
    | "onAnimationStart"
  > {
  /** On (controlled). Pair with `onCheckedChange`. */
  checked?: boolean;
  /** Initial state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the new state after a click, key press or drag. */
  onCheckedChange?: (checked: boolean) => void;
}

/** Thumb travel in px: track 52 − 2 × 4 padding − 24 thumb. */
const TRAVEL = 20;
/** Below this many ms of samples a velocity reading is noise (a single coalesced event). */
const MIN_SAMPLE_SPAN = 10;

function rubber(raw: number) {
  if (raw < 0) return raw * gesture.rubberBand;
  if (raw > TRAVEL) return TRAVEL + (raw - TRAVEL) * gesture.rubberBand;
  return raw;
}

/**
 * An on/off switch. The thumb springs across and stretches with its own speed,
 * so a quick flick looks quicker than a slow drag. It can be dragged; release
 * decides by velocity first, then by which half it's in.
 */
export function Switch({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  className,
  onClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ...rest
}: SwitchProps) {
  const [checked, setChecked] = useControllableState({
    value: checkedProp,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });
  const { reduced } = useMotionPreference();

  // Thumb offset in the switch's own reading direction (the track is mirrored in RTL).
  const x = useMotionValue(checked ? TRAVEL : 0);
  const velocity = useVelocity(x);
  const scaleX = useTransform(velocity, (v) =>
    reduced ? 1 : 1 + Math.min(Math.abs(v) / stretch.velocity, 1) * stretch.max,
  );

  const drag = useRef<{
    startX: number;
    startValue: number;
    rtl: boolean;
    active: boolean;
    samples: { t: number; x: number }[];
  } | null>(null);
  const suppressClick = useRef(false);

  // Follow the state wherever it changes from (click, keyboard, drag, controlled prop).
  useEffect(() => {
    if (drag.current?.active) return;
    const controls = animate(x, checked ? TRAVEL : 0, reduced ? { duration: 0 } : spring.snappy);
    return () => controls.stop();
  }, [checked, reduced, x]);

  const settle = (next: boolean) => {
    if (next === checked) {
      animate(x, next ? TRAVEL : 0, reduced ? { duration: 0 } : spring.snappy);
    } else {
      setChecked(next);
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented || disabled || reduced || !event.isPrimary || event.button !== 0) return;
    drag.current = {
      startX: event.clientX,
      startValue: x.get(),
      rtl: getComputedStyle(event.currentTarget).direction === "rtl",
      active: false,
      samples: [],
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerMove?.(event);
    const d = drag.current;
    if (!d || !event.isPrimary) return;
    const dx = (event.clientX - d.startX) * (d.rtl ? -1 : 1);
    if (!d.active) {
      if (Math.abs(dx) < gesture.dragStart) return;
      d.active = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    x.set(rubber(d.startValue + dx));
    d.samples.push({ t: event.timeStamp, x: dx });
    while (d.samples.length > 2 && event.timeStamp - d.samples[0]!.t > gesture.velocityWindow) {
      d.samples.shift();
    }
  };

  /** Pointer velocity (px/s) over the recent window; 0 when there's too little to measure. */
  const releaseVelocity = (samples: { t: number; x: number }[]) => {
    const first = samples[0];
    const last = samples[samples.length - 1];
    if (!first || !last || last.t - first.t < MIN_SAMPLE_SPAN) return 0;
    return ((last.x - first.x) / (last.t - first.t)) * 1000;
  };

  const endDrag = (event: PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.active) return;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    suppressClick.current = !cancelled;
    const v = releaseVelocity(d.samples);
    const next =
      Math.abs(v) > gesture.flingVelocity ? v > 0 : x.get() > TRAVEL / 2;
    settle(cancelled ? checked : next);
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (suppressClick.current) {
      // This click ends a drag: the drag already decided.
      suppressClick.current = false;
      event.preventDefault();
      return;
    }
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    setChecked(!checked);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-state={checked ? "on" : "off"}
      disabled={disabled}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        endDrag(event, false);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        endDrag(event, true);
      }}
      className={cn(
        "group/switch relative inline-flex h-8 w-13 shrink-0 cursor-pointer items-center rounded-full p-1",
        // 44px hit area around the 32px track.
        "before:absolute before:-inset-1.5 before:content-['']",
        "touch-pan-y select-none outline-none",
        "transition-colors duration-(--su-dur-fast) ease-su-standard",
        // Off: a firmer tint than a hairline so the track reads against the page in both themes.
        checked ? "bg-su-accent" : "bg-[color-mix(in_oklch,var(--su-fg)_18%,transparent)]",
        "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className,
      )}
      {...rest}
    >
      {/* Mirrored in RTL so the thumb's offset always runs toward "on". */}
      <span aria-hidden className="pointer-events-none flex w-full rtl:-scale-x-100">
        <motion.span
          data-switch-thumb=""
          className="block size-6 rounded-full bg-su-surface shadow-su-sm"
          style={{ x, scaleX }}
        />
      </span>
    </button>
  );
}
