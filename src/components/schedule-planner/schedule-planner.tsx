"use client";

import { animate, motion, useMotionValue, type MotionValue } from "motion/react";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/lib/cn";
import { useControllableState } from "@/lib/use-controllable-state";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { gesture, spring } from "@/lib/motion/tokens";

export interface ScheduleEvent {
  /** Unique id. */
  id: string;
  /** Shown in the block. */
  title: string;
  /** Column index into `days`. */
  day: number;
  /** Start, in minutes after midnight. */
  start: number;
  /** End, in minutes after midnight. */
  end: number;
  /** "accent" for the one thing that matters most; everything else stays neutral. */
  tone?: "neutral" | "accent";
}

export interface SchedulePlannerProps
  extends Omit<ComponentPropsWithoutRef<"section">, "defaultValue" | "onChange" | "children"> {
  /** Column headings, e.g. ["Mon 14", "Tue 15", …]. */
  days: readonly string[];
  /** Events (controlled). */
  value?: readonly ScheduleEvent[];
  /** Initial events when uncontrolled. */
  defaultValue?: readonly ScheduleEvent[];
  /** Called with the full list after a move or resize is dropped. */
  onValueChange?: (events: readonly ScheduleEvent[]) => void;
  /** First hour shown. Default 8. */
  startHour?: number;
  /** Hour the grid ends at. Default 18. */
  endHour?: number;
  /** Snap step in minutes. Default 15. */
  step?: number;
  /** Height of one hour in px. Default 56. */
  hourHeight?: number;
  /** Accessible name. Default "Schedule". */
  label?: string;
}

const fmt = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

/**
 * A week planner where events are picked up and dropped into new slots. The
 * block follows your hand 1:1, a dashed outline shows where it will land, and
 * on release it springs into that slot carrying your momentum. The bottom edge
 * stretches the duration. Arrow keys do all of it too.
 */
export function SchedulePlanner({
  days,
  value,
  defaultValue = [],
  onValueChange,
  startHour = 8,
  endHour = 18,
  step = 15,
  hourHeight = 56,
  label = "Schedule",
  className,
  ...rest
}: SchedulePlannerProps) {
  const { reduced } = useMotionPreference();
  const [events, setEvents] = useControllableState<readonly ScheduleEvent[]>({ value, defaultValue, onChange: onValueChange });
  const gridRef = useRef<HTMLDivElement>(null);
  const [colWidth, setColWidth] = useState(0);
  const [preview, setPreview] = useState<{ id: string; day: number; start: number; end: number } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const statusId = useId();

  const minStart = startHour * 60;
  const maxEnd = endHour * 60;
  const pxPerMin = hourHeight / 60;
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i);

  useLayoutEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const measure = () => setColWidth(el.clientWidth / Math.max(1, days.length));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [days.length]);

  const describe = (e: ScheduleEvent) => `${e.title}, ${days[e.day] ?? ""}, ${fmt(e.start)} to ${fmt(e.end)}`;

  const commit = (id: string, patch: Pick<ScheduleEvent, "day" | "start" | "end">) => {
    const current = events.find((e) => e.id === id);
    if (!current) return;
    if (current.day === patch.day && current.start === patch.start && current.end === patch.end) return;
    const next = { ...current, ...patch };
    setEvents(events.map((e) => (e.id === id ? next : e)));
    setAnnouncement(`Moved ${describe(next)}`);
  };

  /** Clamp a move so the whole event stays on the grid. */
  const place = (e: ScheduleEvent, day: number, start: number) => {
    const len = e.end - e.start;
    const s = Math.min(maxEnd - len, Math.max(minStart, start));
    return { day: Math.min(days.length - 1, Math.max(0, day)), start: s, end: s + len };
  };

  const onKey = (ev: KeyboardEvent, e: ScheduleEvent) => {
    const resize = ev.shiftKey;
    let patch: Pick<ScheduleEvent, "day" | "start" | "end"> | null = null;
    if (ev.key === "ArrowUp") {
      patch = resize ? { day: e.day, start: e.start, end: Math.max(e.start + step, e.end - step) } : place(e, e.day, e.start - step);
    } else if (ev.key === "ArrowDown") {
      patch = resize ? { day: e.day, start: e.start, end: Math.min(maxEnd, e.end + step) } : place(e, e.day, e.start + step);
    } else if (ev.key === "ArrowLeft" && !resize) {
      patch = place(e, e.day - 1, e.start);
    } else if (ev.key === "ArrowRight" && !resize) {
      patch = place(e, e.day + 1, e.start);
    }
    if (!patch) return;
    ev.preventDefault();
    commit(e.id, patch);
  };

  return (
    <section aria-label={label} className={cn("w-full overflow-hidden rounded-su-xl border border-su-border bg-su-surface shadow-su-sm", className)} {...rest}>
      <div className="grid grid-cols-[3.5rem_1fr] border-b border-su-border">
        <span />
        <div className="grid" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>
          {days.map((d) => (
            <span key={d} className="border-s border-su-border px-3 py-2.5 text-xs font-medium text-su-muted">
              {d}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[3.5rem_1fr]">
        <div aria-hidden className="relative" style={{ height: (endHour - startHour) * hourHeight }}>
          {hours.slice(0, -1).map((h, i) => (
            <span key={h} className="absolute end-2 -translate-y-1/2 text-[11px] tabular-nums text-su-muted first:translate-y-0.5" style={{ top: i * hourHeight }}>
              {h}:00
            </span>
          ))}
        </div>

        <div
          ref={gridRef}
          role="group"
          aria-label={`${label} grid`}
          aria-describedby={statusId}
          className="relative select-none"
          style={{
            height: (endHour - startHour) * hourHeight,
            backgroundImage: `linear-gradient(to bottom, var(--su-border) 1px, transparent 1px)`,
            backgroundSize: `100% ${hourHeight}px`,
          }}
        >
          {days.map((d, i) => (
            <span
              key={d}
              aria-hidden
              className="absolute inset-y-0 border-s border-su-border"
              style={{ insetInlineStart: `${(i / days.length) * 100}%` }}
            />
          ))}

          {preview && (
            <span
              aria-hidden
              data-planner-ghost=""
              className="pointer-events-none absolute rounded-su-sm border border-dashed border-su-accent/60 bg-su-accent/5"
              style={{
                insetInlineStart: `calc(${(preview.day / days.length) * 100}% + 4px)`,
                width: `calc(${100 / days.length}% - 8px)`,
                top: (preview.start - minStart) * pxPerMin + 1,
                height: (preview.end - preview.start) * pxPerMin - 2,
              }}
            />
          )}

          {events.map((e) => (
            <EventBlock
              key={e.id}
              event={e}
              days={days.length}
              colWidth={colWidth}
              pxPerMin={pxPerMin}
              minStart={minStart}
              maxEnd={maxEnd}
              step={step}
              reduced={reduced}
              preview={preview?.id === e.id ? preview : null}
              place={place}
              onPreview={setPreview}
              onCommit={commit}
              onKeyDown={(ev) => onKey(ev, e)}
              description={describe(e)}
            />
          ))}
        </div>
      </div>

      <p id={statusId} className="sr-only">
        Arrow keys move an event by {step} minutes or a day; Shift with Up or Down changes its length.
      </p>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </section>
  );
}

interface EventBlockProps {
  event: ScheduleEvent;
  days: number;
  colWidth: number;
  pxPerMin: number;
  minStart: number;
  maxEnd: number;
  step: number;
  reduced: boolean;
  preview: { day: number; start: number; end: number } | null;
  place: (e: ScheduleEvent, day: number, start: number) => { day: number; start: number; end: number };
  onPreview: (p: { id: string; day: number; start: number; end: number } | null) => void;
  onCommit: (id: string, patch: { day: number; start: number; end: number }) => void;
  onKeyDown: (ev: KeyboardEvent) => void;
  description: string;
}

function EventBlock({
  event: e,
  days,
  colWidth,
  pxPerMin,
  minStart,
  maxEnd,
  step,
  reduced,
  preview,
  place,
  onPreview,
  onCommit,
  onKeyDown,
  description,
}: EventBlockProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const drag = useRef<{ mode: "move" | "resize"; sx: number; sy: number; active: boolean; pointer: number } | null>(null);
  const [lifted, setLifted] = useState(false);
  const snap = (m: number) => Math.round(m / step) * step;
  // While dragging, the block shows where it will land.
  const shown = preview ?? e;
  const blockRef = useRef<HTMLDivElement>(null);
  const placed = useRef({ day: e.day, start: e.start });

  // Whenever the slot changes (drop or keys), keep the block where it is on screen relative to its
  // new slot, then spring into the slot: one path for pointer and keyboard, carrying any momentum.
  useLayoutEffect(() => {
    const prev = placed.current;
    placed.current = { day: e.day, start: e.start };
    if (prev.day === e.day && prev.start === e.start) return;
    const dir = blockRef.current && isRtl(blockRef.current) ? -1 : 1;
    settle(x, x.get() - (e.day - prev.day) * colWidth * dir, reduced);
    settle(y, y.get() - (e.start - prev.start) * pxPerMin, reduced);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reacts to the slot only
  }, [e.day, e.start]);

  const down = (ev: PointerEvent<HTMLElement>, mode: "move" | "resize") => {
    if (drag.current || (ev.pointerType === "mouse" && ev.button !== 0)) return;
    ev.stopPropagation();
    drag.current = { mode, sx: ev.clientX, sy: ev.clientY, active: false, pointer: ev.pointerId };
  };

  const move = (ev: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.pointer !== ev.pointerId) return;
    const dx = ev.clientX - d.sx;
    const dy = ev.clientY - d.sy;
    if (!d.active) {
      if (Math.hypot(dx, dy) < gesture.dragStart) return;
      d.active = true;
      x.stop();
      y.stop();
      ev.currentTarget.setPointerCapture(ev.pointerId);
      setLifted(true);
    }
    if (d.mode === "move") {
      x.set(dx);
      y.set(dy);
      const dayShift = colWidth ? Math.round((dx * (isRtl(ev.currentTarget) ? -1 : 1)) / colWidth) : 0;
      const target = place(e, e.day + dayShift, snap(e.start + dy / pxPerMin));
      if (!preview || preview.day !== target.day || preview.start !== target.start) onPreview({ id: e.id, ...target });
    } else {
      const end = Math.min(maxEnd, Math.max(e.start + step, snap(e.end + dy / pxPerMin)));
      if (!preview || preview.end !== end) onPreview({ id: e.id, day: e.day, start: e.start, end });
    }
  };

  const up = (ev: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.pointer !== ev.pointerId) return;
    drag.current = null;
    setLifted(false);
    onPreview(null);
    if (!d.active) return;
    const target = preview ?? e;
    // Dropped where it started: spring back from the release point.
    if (target.day === e.day && target.start === e.start) {
      settle(x, x.get(), reduced);
      settle(y, y.get(), reduced);
    }
    onCommit(e.id, target);
  };

  const accent = e.tone === "accent";
  const length = shown.end - shown.start;

  return (
    <motion.div
      ref={blockRef}
      role="button"
      tabIndex={0}
      aria-label={description}
      data-planner-event={e.id}
      onPointerDown={(ev) => down(ev, "move")}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
      onKeyDown={onKeyDown}
      className={cn(
        "absolute cursor-grab touch-none overflow-hidden rounded-su-sm border px-2.5 text-start outline-none active:cursor-grabbing",
        length >= 30 ? "py-1.5" : "flex items-center py-0",
        "transition-[box-shadow] duration-(--su-dur-fast) ease-su-standard focus-visible:ring-2 focus-visible:ring-su-accent",
        accent ? "border-su-accent/40 bg-su-accent text-su-accent-fg" : "border-su-border bg-su-bg text-su-fg",
        lifted ? "z-20 shadow-su-md" : "z-10 shadow-su-sm",
      )}
      style={{
        x,
        y,
        insetInlineStart: `calc(${(e.day / days) * 100}% + 4px)`,
        width: `calc(${100 / days}% - 8px)`,
        top: (e.start - minStart) * pxPerMin + 1,
        height: length * pxPerMin - 2,
      }}
    >
      <p className={cn("truncate font-medium", length >= 30 ? "text-xs leading-4" : "text-[10px] leading-none")}>{e.title}</p>
      {length >= 45 && (
        <p className={cn("truncate text-[11px] leading-4 tabular-nums", accent ? "opacity-80" : "text-su-muted")}>
          {fmt(shown.start)} – {fmt(shown.end)}
        </p>
      )}
      <span
        aria-hidden
        data-planner-resize=""
        onPointerDown={(ev) => down(ev, "resize")}
        className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize"
      />
    </motion.div>
  );
}

/** Re-base a motion value to `from` (keeping the release velocity) and spring it to 0. */
function settle(mv: MotionValue<number>, from: number, reduced: boolean) {
  const velocity = mv.getVelocity();
  mv.jump(from);
  if (reduced || from === 0) mv.jump(0);
  else animate(mv, 0, { ...spring.snappy, velocity });
}

function isRtl(el: Element) {
  return getComputedStyle(el).direction === "rtl";
}
