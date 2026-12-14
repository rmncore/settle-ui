"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  type PanInfo,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, gesture, scale, spring, toastTokens } from "@/lib/motion/tokens";

/* ------------------------------------------------------------------ store */

export interface ToastAction {
  /** Button text, e.g. "Undo". */
  label: string;
  /** Runs before the toast is dismissed. */
  onClick: () => void;
}

export interface ToastOptions {
  /** Main line. */
  title: ReactNode;
  /** Optional second line. */
  description?: ReactNode;
  /** One action, typically Undo. Toasts with an action stay longer and show a countdown. */
  action?: ToastAction;
  /** Seconds on screen. Defaults to `toastTokens.duration` (or `durationAction` with an action). `Infinity` stays until dismissed. */
  duration?: number;
  /** Reuse an id to replace an existing toast in place. */
  id?: string;
  /** Plain-text version for screen readers when `title`/`description` aren't strings. */
  announcement?: string;
}

interface ToastRecord extends ToastOptions {
  id: string;
  duration: number;
}

type Listener = () => void;
let records: ToastRecord[] = [];
const listeners = new Set<Listener>();
let counter = 0;
const EMPTY: ToastRecord[] = [];

function emit() {
  for (const fn of Array.from(listeners)) fn();
}

function subscribe(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/**
 * Show a toast. Returns its id. Call from anywhere once a `<Toaster />` is mounted.
 *
 * ```ts
 * toast({ title: "Message archived", action: { label: "Undo", onClick: restore } });
 * ```
 */
export function toast(options: ToastOptions): string {
  const id = options.id ?? `su-toast-${++counter}`;
  const duration =
    options.duration ?? (options.action ? toastTokens.durationAction : toastTokens.duration);
  const record: ToastRecord = { ...options, id, duration };
  const existing = records.findIndex((r) => r.id === id);
  records =
    existing === -1
      ? [...records, record]
      : records.map((r, i) => (i === existing ? record : r));
  emit();
  return id;
}

/** Dismiss one toast, or all of them when called without an id. */
toast.dismiss = (id?: string) => {
  const next = id === undefined ? [] : records.filter((r) => r.id !== id);
  if (next.length === records.length) return;
  records = next;
  emit();
};

/* ---------------------------------------------------------------- toaster */

export interface ToasterProps extends Omit<ComponentPropsWithoutRef<"section">, "children"> {
  /** Where the stack sits. Default `bottom-right`. */
  position?: "bottom-right" | "bottom-center";
  /** Label for the landmark. Default "Notifications". */
  label?: string;
  /** Text for each toast's close button. Default "Dismiss". */
  dismissLabel?: string;
}

/**
 * Renders toasts as a stack: the newest in front, older ones tucked behind.
 * Hovering or focusing the stack fans it out and pauses every timer; toasts
 * can be swiped away sideways. F8 moves focus to the newest toast.
 */
export function Toaster({
  position = "bottom-right",
  label = "Notifications",
  dismissLabel = "Dismiss",
  className,
  ...rest
}: ToasterProps) {
  const list = useSyncExternalStore(subscribe, () => records, () => EMPTY);
  const { reduced } = useMotionPreference();
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const listRef = useRef<HTMLOListElement>(null);

  const expanded = hovered || focusWithin;
  const paused = expanded || pressed || hidden;

  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // F8 jumps to the newest toast (a common convention for notification regions).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "F8") return;
      const newest = listRef.current?.querySelector<HTMLElement>("[data-toast]:last-of-type");
      if (!newest) return;
      event.preventDefault();
      newest.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Nothing left to hover: collapse, so the next toast doesn't arrive fanned out.
  useEffect(
    () =>
      subscribe(() => {
        if (records.length > 0) return;
        setHovered(false);
        setFocusWithin(false);
      }),
    [],
  );

  const setHeight = useCallback(
    (id: string, height: number) => setHeights((h) => (h[id] === height ? h : { ...h, [id]: height })),
    [],
  );

  const newest = list[list.length - 1];
  const front = newest ? (heights[newest.id] ?? 0) : 0;

  // Offsets from the bottom when fanned out: each toast sits above the newer ones.
  const offsets: number[] = [];
  let acc = 0;
  for (let depth = 0; depth < list.length; depth++) {
    const record = list[list.length - 1 - depth]!;
    offsets[depth] = acc;
    acc += (heights[record.id] ?? 0) + toastTokens.gap;
  }

  return (
    <section
      aria-label={label}
      className={cn(
        "pointer-events-none fixed bottom-4 z-50 w-[min(24rem,calc(100vw-2rem))]",
        position === "bottom-right" ? "end-4" : "left-1/2 -translate-x-1/2",
        className,
      )}
      {...rest}
    >
      {/* One persistent live region: freshly inserted regions aren't announced reliably. */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {newest ? (newest.announcement ?? textOf(newest)) : ""}
      </div>
      <ol
        ref={listRef}
        className="pointer-events-auto relative"
        style={{ height: front }}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setHovered(false);
        }}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        onFocus={() => setFocusWithin(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusWithin(false);
        }}
      >
        <AnimatePresence initial={false}>
          {list.map((record, i) => {
            const depth = list.length - 1 - i;
            return (
              <ToastItem
                key={record.id}
                record={record}
                depth={depth}
                expanded={expanded}
                offset={offsets[depth] ?? 0}
                paused={paused}
                reduced={reduced}
                dismissLabel={dismissLabel}
                onHeight={setHeight}
              />
            );
          })}
        </AnimatePresence>
      </ol>
    </section>
  );
}

function textOf(record: ToastRecord) {
  const parts = [record.title, record.description].filter((p) => typeof p === "string" || typeof p === "number");
  return parts.join(". ");
}

/* ------------------------------------------------------------------- item */

interface ToastItemProps {
  record: ToastRecord;
  depth: number;
  expanded: boolean;
  offset: number;
  paused: boolean;
  reduced: boolean;
  dismissLabel: string;
  onHeight: (id: string, height: number) => void;
}

function ToastItem({ record, depth, expanded, offset, paused, reduced, dismissLabel, onHeight }: ToastItemProps) {
  const ref = useRef<HTMLLIElement>(null);
  const [swipe, setSwipe] = useState<1 | -1 | null>(null);
  const progress = useMotionValue(1);
  const remaining = useRef(record.duration * 1000);
  const { id, duration } = record;

  // Report height for the fanned-out layout.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    onHeight(id, el.offsetHeight);
    const ro = new ResizeObserver(() => onHeight(id, el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [id, onHeight]);

  // Replacing a toast in place restarts its clock.
  useEffect(() => {
    remaining.current = duration * 1000;
    progress.set(1);
  }, [record, duration, progress]);

  // The clock: a timeout decides; the motion value only draws the countdown.
  useEffect(() => {
    if (paused || !Number.isFinite(duration) || swipe !== null) return;
    const started = Date.now();
    const timer = window.setTimeout(() => toast.dismiss(id), remaining.current);
    const bar = animate(progress, 0, { duration: remaining.current / 1000, ease: "linear" });
    return () => {
      window.clearTimeout(timer);
      bar.stop();
      remaining.current = Math.max(0, remaining.current - (Date.now() - started));
    };
  }, [paused, duration, id, swipe, progress, record]);

  // A swipe first re-renders with its exit direction, then leaves.
  useEffect(() => {
    if (swipe !== null) toast.dismiss(id);
  }, [swipe, id]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const width = ref.current?.offsetWidth ?? 1;
    const fling = Math.abs(info.velocity.x) > gesture.flingVelocity;
    const far = Math.abs(info.offset.x) > width * gesture.dismissDistance;
    if (fling || far) setSwipe((fling ? info.velocity.x : info.offset.x) > 0 ? 1 : -1);
  };

  const hiddenInStack = !expanded && depth >= toastTokens.visible;
  const target = reduced
    ? { opacity: hiddenInStack ? 0 : 1, y: expanded ? -offset : 0, scale: 1 }
    : expanded
      ? { opacity: 1, y: -offset, scale: 1 }
      : {
          opacity: hiddenInStack ? 0 : 1,
          y: -depth * toastTokens.peek,
          scale: 1 - depth * toastTokens.scaleStep,
        };

  const exitBase = { duration: exitDur(dur.slow), ease: ease.out };
  const exit = reduced
    ? { opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }
    : swipe !== null
      ? { x: `${swipe * 110}%`, opacity: 0, transition: exitBase }
      : { opacity: 0, scale: scale.enter, transition: exitBase };

  return (
    <motion.li
      ref={ref}
      data-toast=""
      data-depth={depth}
      tabIndex={0}
      aria-hidden={hiddenInStack || undefined}
      inert={hiddenInStack || undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.target === event.currentTarget) {
          event.preventDefault();
          toast.dismiss(id);
        }
      }}
      drag={reduced ? false : "x"}
      dragMomentum={false}
      dragSnapToOrigin
      dragElastic={0.6}
      onDragEnd={onDragEnd}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 1 }}
      animate={target}
      exit={exit}
      transition={
        reduced
          ? { duration: dur.fast, ease: ease.out }
          : { ...spring.layout, opacity: { duration: dur.base, ease: ease.out } }
      }
      style={{ zIndex: 100 - depth, transformOrigin: "50% 100%" }}
      className={cn(
        "absolute inset-x-0 bottom-0 cursor-grab touch-pan-y rounded-su-lg border border-su-border bg-su-surface shadow-su-md outline-none active:cursor-grabbing",
        // Bridges the gap between fanned-out toasts so the pointer doesn't "leave" in between.
        "after:absolute after:inset-x-0 after:-bottom-2 after:h-2 after:content-['']",
        "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
      )}
    >
      <motion.div
        className="flex items-start gap-3 p-4"
        animate={{ opacity: expanded || depth === 0 ? 1 : 0 }}
        transition={{ duration: dur.fast, ease: ease.standard }}
      >
        <div className="min-w-0 flex-1 py-0.5">
          <p className="text-sm font-medium text-su-fg">{record.title}</p>
          {record.description !== undefined && (
            <p className="mt-0.5 text-sm text-su-muted">{record.description}</p>
          )}
        </div>
        {record.action && (
          <button
            type="button"
            onClick={() => {
              record.action?.onClick();
              toast.dismiss(id);
            }}
            className="relative min-h-8 shrink-0 cursor-pointer rounded-full border border-su-border px-3 text-sm font-medium text-su-fg outline-none transition-colors duration-(--su-dur-fast) ease-su-standard before:absolute before:-inset-1.5 before:content-[''] pointer-fine:hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent"
          >
            {record.action.label}
          </button>
        )}
        <button
          type="button"
          aria-label={dismissLabel}
          onClick={() => toast.dismiss(id)}
          className="relative -me-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard before:absolute before:-inset-1.5 before:content-[''] pointer-fine:hover:bg-su-border pointer-fine:hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5">
            <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </motion.div>
      {record.action && Number.isFinite(duration) && !reduced && (
        <motion.span
          aria-hidden
          data-toast-countdown=""
          className="absolute inset-x-4 bottom-0 h-px origin-left bg-su-fg/40 rtl:origin-right"
          style={{ scaleX: progress }}
        />
      )}
    </motion.li>
  );
}
