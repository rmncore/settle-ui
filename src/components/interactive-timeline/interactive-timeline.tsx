"use client";

import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useControllableState } from "@/lib/use-controllable-state";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, gesture, spring } from "@/lib/motion/tokens";

export interface TimelineEvent {
  /** Unique id. */
  id: string;
  /** Short date label on the track, e.g. "Mar 2021". */
  date: string;
  /** Headline in the detail panel. */
  title: string;
  /** Detail content. */
  body?: ReactNode;
}

export interface InteractiveTimelineProps
  extends Omit<ComponentPropsWithoutRef<"section">, "defaultValue" | "onChange" | "children"> {
  /** Events in chronological order. */
  events: readonly TimelineEvent[];
  /** Selected event id (controlled). */
  value?: string;
  /** Initially selected event id when uncontrolled. Defaults to the last event. */
  defaultValue?: string;
  /** Called when the selection changes. */
  onValueChange?: (id: string) => void;
  /** Accessible name. Default "Timeline". */
  label?: string;
  /** Distance between events on the track, in px. Default 152. */
  spacing?: number;
}

/**
 * A horizontal timeline you can drag and fling. The track snaps the nearest
 * event to the centre with momentum; the detail below slides in from the
 * direction you travelled. Arrow keys step through it.
 */
export function InteractiveTimeline({
  events,
  value,
  defaultValue,
  onValueChange,
  label = "Timeline",
  spacing = 152,
  className,
  ...rest
}: InteractiveTimelineProps) {
  const { reduced } = useMotionPreference();
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue: defaultValue ?? events.at(-1)?.id ?? "",
    onChange: onValueChange,
  });
  const index = Math.max(0, events.findIndex((e) => e.id === selected));
  const id = useId();
  const viewportRef = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [width, setWidth] = useState(0);
  const x = useMotionValue(0);
  // Direction of the last move, derived during render (no ref reads): +1 forward, -1 back.
  const [travel, setTravel] = useState({ index, direction: 1 });
  if (travel.index !== index) setTravel({ index, direction: index > travel.index ? 1 : -1 });
  const direction = travel.index !== index ? (index > travel.index ? 1 : -1) : travel.direction;
  const drag = useRef<{ startX: number; startValue: number; active: boolean; pointer: number } | null>(null);
  const suppressClick = useRef(false);

  const targetFor = (i: number, w = width) => w / 2 - (i * spacing + spacing / 2);
  const minX = targetFor(events.length - 1);
  const maxX = targetFor(0);

  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // Width changes (first measure, resize) place the track without animating.
  useLayoutEffect(() => {
    if (width) x.set(targetFor(index));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on width; selection animates below
  }, [width]);

  useEffect(() => {
    if (!width || drag.current?.active) return;
    const controls = animate(x, targetFor(index), reduced ? { duration: 0 } : spring.snappy);
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- targetFor reads width and spacing
  }, [index, reduced]);

  const select = (i: number, focus = false) => {
    const clamped = Math.min(events.length - 1, Math.max(0, i));
    const event = events[clamped];
    if (!event) return;
    if (event.id === selected) {
      // Same event: still settle the track back onto it.
      animate(x, targetFor(clamped), reduced ? { duration: 0 } : spring.snappy);
    }
    setSelected(event.id);
    if (focus) tabs.current[clamped]?.focus();
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    drag.current = { startX: e.clientX, startValue: x.get(), active: false, pointer: e.pointerId };
    suppressClick.current = false;
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    if (!d.active) {
      if (Math.abs(dx) < gesture.dragStart) return;
      d.active = true;
      x.stop();
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    let next = d.startValue + dx;
    if (next > maxX) next = maxX + (next - maxX) * gesture.rubberBand;
    if (next < minX) next = minX + (next - minX) * gesture.rubberBand;
    x.set(next);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    drag.current = null;
    if (!d.active) return;
    suppressClick.current = Math.abs(e.clientX - d.startX) > gesture.clickSlop;
    const projected = x.get() + x.getVelocity() * gesture.momentum;
    const i = Math.round((width / 2 - spacing / 2 - projected) / spacing);
    const clamped = Math.min(events.length - 1, Math.max(0, i));
    const target = targetFor(clamped);
    animate(x, target, reduced ? { duration: 0 } : { ...spring.snappy, velocity: x.getVelocity() });
    const event = events[clamped];
    if (event) setSelected(event.id);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: events.length - 1 };
    const next = keys[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(next, true);
  };

  const current = events[index];
  const panelFrom = (dir: number) =>
    reduced ? { opacity: 0 } : { opacity: 0, x: dir * distance.tabSlide, filter: `blur(${distance.crossfadeBlur}px)` };

  return (
    <section aria-label={label} className={cn("w-full", className)} {...rest}>
      <div
        ref={viewportRef}
        dir="ltr"
        data-timeline-viewport=""
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onLostPointerCapture={onPointerUp}
        className="relative cursor-grab touch-pan-y overflow-hidden py-2 select-none active:cursor-grabbing [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
      >
        <motion.div
          role="tablist"
          aria-label={label}
          onKeyDown={onKeyDown}
          className="relative flex w-max"
          style={{ x }}
        >
          <span aria-hidden className="absolute top-[22px] h-px bg-su-border" style={{ left: spacing / 2, width: (events.length - 1) * spacing }} />
          <motion.span
            aria-hidden
            data-timeline-progress=""
            className="absolute top-[22px] h-px origin-left bg-su-accent"
            style={{ left: spacing / 2, width: Math.max(1, (events.length - 1) * spacing) }}
            initial={false}
            animate={{ scaleX: events.length > 1 ? index / (events.length - 1) : 0 }}
            transition={reduced ? { duration: 0 } : spring.layout}
          />
          {events.map((event, i) => {
            const active = i === index;
            return (
              <button
                key={event.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-selected={active}
                aria-controls={`${id}-panel`}
                tabIndex={active ? 0 : -1}
                onClick={() => {
                  if (suppressClick.current) {
                    suppressClick.current = false;
                    return;
                  }
                  select(i);
                }}
                className="group relative flex min-h-11 shrink-0 cursor-pointer flex-col items-center gap-3 rounded-su-md pt-4 pb-2 outline-none focus-visible:ring-2 focus-visible:ring-su-accent"
                style={{ width: spacing }}
              >
                <span className="relative grid size-3 place-items-center">
                  <motion.span
                    aria-hidden
                    className={cn(
                      "size-3 rounded-full border-2 transition-colors duration-(--su-dur-fast) ease-su-standard",
                      active ? "border-su-accent bg-su-accent" : i < index ? "border-su-accent bg-su-surface" : "border-su-border bg-su-surface",
                    )}
                    initial={false}
                    animate={{ scale: active && !reduced ? 1.35 : 1 }}
                    transition={spring.snappy}
                  />
                </span>
                <span
                  className={cn(
                    "text-sm whitespace-nowrap tabular-nums transition-colors duration-(--su-dur-fast) ease-su-standard",
                    active ? "font-medium text-su-fg" : "text-su-muted group-hover:text-su-fg",
                  )}
                >
                  {event.date}
                </span>
              </button>
            );
          })}
        </motion.div>
      </div>

      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${index}`}
        className="relative mx-auto mt-8 max-w-xl overflow-hidden px-2 text-center"
      >
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          {current && (
            <motion.div
              key={current.id}
              custom={direction}
              variants={{
                enter: (dir: number) => panelFrom(dir),
                center: { opacity: 1, x: 0, filter: "blur(0px)", transition: { duration: dur.base, ease: ease.out } },
                exit: (dir: number) => ({ ...panelFrom(-dir), transition: { duration: exitDur(dur.base), ease: ease.out } }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <p className="text-xs font-medium tracking-wide text-su-accent uppercase">{current.date}</p>
              <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-balance">{current.title}</h3>
              {current.body && <div className="mt-3 text-[15px] leading-7 text-pretty text-su-muted">{current.body}</div>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
