"use client";

import { motion, useAnimationFrame, useInView, useMotionValue, wrap } from "motion/react";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, gesture, speed as speedTokens } from "@/lib/motion/tokens";

const DRAG_START = gesture.dragStart;
const VELOCITY_WINDOW = gesture.velocityWindow;
const KEY_NUDGE = distance.marqueeNudge;
/** Velocity difference (px/s) below which momentum counts as settled. */
const SETTLE = 0.5;

export interface DraggableMarqueeProps extends Omit<ComponentPropsWithoutRef<"section">, "children"> {
  /** One set of items; the component repeats it to fill the row. */
  children: ReactNode;
  /** Drift speed in px/s. Defaults to `speed.marquee`. */
  speed?: number;
  /** Drift direction. */
  direction?: "left" | "right";
}

export interface PointerSample {
  /** Event time in ms. */
  t: number;
  /** Pointer x in px. */
  x: number;
}

/**
 * Ease the current velocity toward the drift velocity. Exponential decay with
 * time constant `gesture.momentum`, so a fling travels velocity × momentum
 * extra px before it is back to drifting.
 */
export function settleVelocity(current: number, drift: number, dt: number) {
  const next = drift + (current - drift) * Math.exp(-dt / gesture.momentum);
  return Math.abs(next - drift) < SETTLE ? drift : next;
}

/** Release velocity in px/s from the samples of the last `VELOCITY_WINDOW` ms. */
export function releaseVelocity(samples: readonly PointerSample[], now: number) {
  const last = samples.at(-1);
  if (!last || now - last.t > VELOCITY_WINDOW) return 0;
  const first = samples.find((s) => last.t - s.t <= VELOCITY_WINDOW) ?? last;
  const dt = last.t - first.t;
  return dt > 0 ? ((last.x - first.x) / dt) * 1000 : 0;
}

interface DragState {
  id: number;
  startX: number;
  startY: number;
  originX: number;
  originPos: number;
  active: boolean;
  samples: PointerSample[];
}

/** A drifting row you can grab, drag and fling; it keeps your momentum, then drifts on. */
export function DraggableMarquee({
  children,
  speed = speedTokens.marquee,
  direction = "left",
  className,
  onKeyDown,
  "aria-describedby": describedBy,
  ...rest
}: DraggableMarqueeProps) {
  const { reduced } = useMotionPreference();
  const hintId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);
  const [paused, setPaused] = useState(false);
  const inView = useInView(rootRef);

  const x = useMotionValue(0);
  const velocity = useRef(0);
  const copyWidth = useRef(0);
  const focusInside = useRef(false);
  const drag = useRef<DragState | null>(null);
  const suppressClick = useRef(false);

  const drift = direction === "left" ? -speed : speed;

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const copy = copyRef.current;
    if (!viewport || !copy) return;
    const measure = () => {
      copyWidth.current = copy.offsetWidth;
      const needed = copy.offsetWidth > 0 ? Math.ceil(viewport.offsetWidth / copy.offsetWidth) + 1 : 1;
      setCopies((c) => (c === Math.max(2, needed) ? c : Math.max(2, needed)));
      // Re-wrap after a resize; leave the SSR position (0) alone so the first copy stays in place.
      const w = copy.offsetWidth;
      if (w > 0 && (x.get() < -w || x.get() > 0)) x.set(wrap(-w, 0, x.get()));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    ro.observe(copy);
    return () => ro.disconnect();
  }, [reduced, x]);

  const place = (next: number) => {
    const width = copyWidth.current;
    x.set(width > 0 ? wrap(-width, 0, next) : next);
  };

  useAnimationFrame((_, delta) => {
    if (reduced || !inView || drag.current || copyWidth.current === 0) return;
    const dt = delta / 1000;
    const target = paused || focusInside.current ? 0 : drift;
    velocity.current = settleVelocity(velocity.current, target, dt);
    if (velocity.current !== 0) place(x.get() + velocity.current * dt);
  });

  const release = (event: PointerEvent<HTMLDivElement>, fling: boolean) => {
    const d = drag.current;
    if (!d || event.pointerId !== d.id) return;
    drag.current = null;
    const viewport = event.currentTarget;
    delete viewport.dataset.dragging;
    if (viewport.hasPointerCapture?.(d.id)) viewport.releasePointerCapture(d.id);
    if (!d.active) return;
    suppressClick.current = Math.abs(event.clientX - d.startX) > gesture.clickSlop;
    velocity.current = fling ? releaseVelocity(d.samples, event.timeStamp) : 0;
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current || !event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    // Catch the row: it holds still under the pointer until release.
    velocity.current = 0;
    drag.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: event.clientX,
      originPos: x.get(),
      active: false,
      samples: [],
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || event.pointerId !== d.id) return;
    if (!d.active) {
      const dx = event.clientX - d.startX;
      const dy = event.clientY - d.startY;
      if (Math.abs(dy) > DRAG_START && Math.abs(dy) > Math.abs(dx)) {
        release(event, false);
        return;
      }
      if (Math.abs(dx) < DRAG_START) return;
      // Start from here so the row doesn't jump by the threshold.
      d.active = true;
      d.originX = event.clientX;
      d.originPos = x.get();
      event.currentTarget.setPointerCapture?.(event.pointerId);
      event.currentTarget.dataset.dragging = "";
    }
    place(d.originPos + event.clientX - d.originX);
    d.samples.push({ t: event.timeStamp, x: event.clientX });
    while (d.samples.length > 2 && event.timeStamp - d.samples[0]!.t > VELOCITY_WINDOW) d.samples.shift();
  };

  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    focusInside.current = true;
    const viewport = event.currentTarget;
    const target = event.target;
    const width = copyWidth.current;
    if (target === viewport || width === 0) return;
    const v = viewport.getBoundingClientRect();
    const t = target.getBoundingClientRect();
    let shift = 0;
    if (t.left < v.left) shift = v.left - t.left;
    else if (t.right > v.right) shift = Math.max(v.right - t.right, v.left - t.left);
    // Stay inside one wrap so the focused copy never jumps away mid-glide.
    shift = Math.max(-width - x.get(), Math.min(-x.get(), shift));
    // Glide there with fling physics: with the drift held, the row travels exactly `shift`.
    if (shift !== 0) velocity.current = shift / gesture.momentum;
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) focusInside.current = false;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.target !== event.currentTarget) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    // Like scrolling: Right reveals what's to the right, so content moves left.
    const sign = event.key === "ArrowRight" ? -1 : 1;
    velocity.current += (sign * KEY_NUDGE) / gesture.momentum;
  };

  if (reduced) {
    return (
      <section
        className={cn("w-full [--su-marquee-gap:1rem]", className)}
        aria-describedby={describedBy}
        onKeyDown={onKeyDown}
        {...rest}
      >
        <div
          data-marquee-scroller=""
          tabIndex={0}
          className="overflow-x-auto overscroll-x-contain rounded-su-lg pb-4 outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg"
        >
          <div className="flex w-max gap-(--su-marquee-gap)">{children}</div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={rootRef}
      tabIndex={0}
      aria-describedby={describedBy ? `${hintId} ${describedBy}` : hintId}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative w-full rounded-su-lg outline-none [--su-marquee-gap:1rem]",
        "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-bg",
        className,
      )}
      {...rest}
    >
      <div
        ref={viewportRef}
        data-marquee-viewport=""
        className="cursor-grab touch-pan-y overflow-x-clip select-none data-dragging:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => release(event, true)}
        onPointerCancel={(event) => release(event, false)}
        onLostPointerCapture={(event) => release(event, false)}
        onClickCapture={handleClickCapture}
        onDragStart={(event) => event.preventDefault()}
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        <motion.div data-marquee-track="" className="flex w-max" style={{ x }}>
          {Array.from({ length: copies }, (_, i) => (
            <div
              key={i}
              ref={i === 0 ? copyRef : undefined}
              aria-hidden={i === 0 ? undefined : true}
              inert={i !== 0}
              data-marquee-copy=""
              className="flex shrink-0 gap-(--su-marquee-gap) pe-(--su-marquee-gap)"
            >
              {children}
            </div>
          ))}
        </motion.div>
      </div>
      <div className="mt-4 flex justify-end px-1">
        <button
          type="button"
          aria-label={paused ? "Play scrolling content" : "Pause scrolling content"}
          onClick={() => setPaused((p) => !p)}
          className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-su-border bg-su-surface px-4 text-xs font-medium text-su-muted shadow-su-sm outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
        >
          {paused ? "Play" : "Pause"}
        </button>
      </div>
      <span id={hintId} className="sr-only">
        Drag the row, or use the left and right arrow keys, to move it.
      </span>
    </section>
  );
}
