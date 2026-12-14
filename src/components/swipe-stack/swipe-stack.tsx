"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useIsPresent,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, gesture, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export type SwipeDirection = "left" | "right";

/** Visual depth constants. Layout, not timing. */
const VISIBLE = 3;
const DEPTH_SCALE = 0.05;
const DEPTH_LIFT = 12;
/** How far the card behind rises toward the top while the top card is dragged (0–1). */
const RISE = 0.5;
/** Px of drag mapped to full tilt. */
const TILT_RANGE = 320;

export interface SwipeStackProps<T>
  extends Omit<ComponentPropsWithoutRef<"div">, "children" | "defaultValue" | "onChange"> {
  /** Cards in order; the first is on top. */
  items: readonly T[];
  /** Stable key for an item. */
  getKey: (item: T) => string;
  /** Short name for an item, used in screen-reader announcements. */
  getLabel: (item: T) => string;
  /** Card content. The stack draws the card surface around it. */
  renderCard: (item: T) => ReactNode;
  /** Called after a card is thrown. */
  onSwipe?: (item: T, direction: SwipeDirection) => void;
  /** Called after a card is restored by undo. */
  onUndo?: (item: T) => void;
  /** Number of cards swiped so far (controlled). */
  index?: number;
  /** Initial number of cards swiped (uncontrolled). */
  defaultIndex?: number;
  /** Called whenever the number of swiped cards changes. */
  onIndexChange?: (index: number) => void;
  /** Button text and empty-state content. */
  labels?: { left?: string; right?: string; undo?: string; empty?: ReactNode };
}

interface Action {
  type: "swipe" | "undo";
  direction: SwipeDirection;
  /** Release velocity (px/s) to carry into the throw. */
  velocity: number;
  /** Distance to throw/enter from, px. */
  distance: number;
}

/**
 * A stack of cards sorted by flinging left or right, with undo.
 * Velocity decides first, distance second.
 */
export function SwipeStack<T>({
  items,
  getKey,
  getLabel,
  renderCard,
  onSwipe,
  onUndo,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  labels,
  className,
  onKeyDown,
  "aria-label": ariaLabel = "Cards",
  ...rest
}: SwipeStackProps<T>) {
  const { reduced } = useMotionPreference();
  const [index, setIndex] = useControllableState({
    value: indexProp,
    defaultValue: defaultIndex,
    onChange: onIndexChange,
  });
  const [directions, setDirections] = useState<SwipeDirection[]>([]);
  const [action, setAction] = useState<Action | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  /** Top card's drag progress toward dismissal, 0–1. Drives the card behind. */
  const progress = useMotionValue(0);

  const left = labels?.left ?? "Pass";
  const right = labels?.right ?? "Keep";
  const undoLabel = labels?.undo ?? "Undo";

  const visible = items.slice(index, index + VISIBLE);
  const remaining = Math.max(0, items.length - index);

  const throwDistance = () => (rootRef.current?.offsetWidth ?? 400) * 1.5;

  const swipe = (direction: SwipeDirection, velocity = 0) => {
    const item = items[index];
    if (item === undefined) return;
    setAction({ type: "swipe", direction, velocity, distance: throwDistance() });
    setDirections((d) => [...d.slice(0, index), direction]);
    setIndex(index + 1);
    progress.set(0);
    setAnnouncement(`${direction === "right" ? right : left}: ${getLabel(item)}. ${remaining - 1} left.`);
    onSwipe?.(item, direction);
  };

  const undo = () => {
    if (index === 0) return;
    const item = items[index - 1];
    if (item === undefined) return;
    setAction({
      type: "undo",
      direction: directions[index - 1] ?? "right",
      velocity: 0,
      distance: throwDistance(),
    });
    setIndex(index - 1);
    setAnnouncement(`Restored ${getLabel(item)}. ${remaining + 1} left.`);
    onUndo?.(item);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.target !== event.currentTarget) return;
    if (event.key === "ArrowLeft") swipe("left");
    else if (event.key === "ArrowRight") swipe("right");
    else if (event.key === "z" || event.key === "Z") undo();
    else return;
    event.preventDefault();
  };

  return (
    <div className={cn("flex flex-col items-center gap-6", className)} {...rest}>
      <div
        ref={rootRef}
        role="group"
        aria-roledescription="card stack"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="relative aspect-[3/4] w-full rounded-su-xl outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-bg"
        style={{ marginTop: DEPTH_LIFT * (VISIBLE - 1) }}
      >
        <AnimatePresence initial={false} custom={action}>
          {visible
            .map((item, depth) => (
              <Card
                key={getKey(item)}
                depth={depth}
                action={action}
                restored={action?.type === "undo" && depth === 0}
                progress={progress}
                reduced={reduced}
                onRelease={(direction, velocity) => swipe(direction, velocity)}
              >
                {renderCard(item)}
              </Card>
            ))
            .reverse()}
        </AnimatePresence>
        {remaining === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: reduced ? 0 : dur.fast, duration: dur.base, ease: ease.out } }}
            className="absolute inset-0 flex items-center justify-center rounded-su-xl border border-dashed border-su-border p-8 text-center text-sm text-su-muted"
          >
            {labels?.empty ?? "That’s everything."}
          </motion.div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <StackButton onClick={() => swipe("left")} disabled={remaining === 0}>
          {left}
        </StackButton>
        <StackButton onClick={undo} disabled={index === 0} quiet>
          {undoLabel}
        </StackButton>
        <StackButton onClick={() => swipe("right")} disabled={remaining === 0}>
          {right}
        </StackButton>
      </div>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}

function StackButton({
  quiet,
  className,
  ...props
}: ComponentPropsWithoutRef<"button"> & { quiet?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-11 min-w-20 cursor-pointer items-center justify-center rounded-full px-5 text-sm font-medium outline-none",
        "transition-[color,background-color,opacity] duration-(--su-dur-fast) ease-su-standard",
        "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
        "disabled:cursor-not-allowed disabled:opacity-40",
        quiet
          ? "text-su-muted hover:text-su-fg"
          : "border border-su-border bg-su-surface text-su-fg shadow-su-sm hover:bg-su-bg",
        className,
      )}
      {...props}
    />
  );
}

interface CardProps {
  depth: number;
  action: Action | null;
  restored: boolean;
  progress: MotionValue<number>;
  reduced: boolean;
  onRelease: (direction: SwipeDirection, velocity: number) => void;
  children: ReactNode;
}

const depthScale = (depth: number) => 1 - DEPTH_SCALE * depth;

/** Where a card starts: from the side it left when restored, else tucked one level deeper. */
function enterFrom(action: Action | null, restored: boolean, depth: number) {
  if (restored && action) return { x: (action.direction === "right" ? 1 : -1) * action.distance, opacity: 1 };
  return { opacity: 0, scale: depthScale(depth + 1), y: -DEPTH_LIFT * depth };
}

const variants = {
  exit: (action: Action | null) => {
    if (!action || action.type !== "swipe") return { opacity: 0, transition: { duration: exitDur(dur.fast) } };
    const sign = action.direction === "right" ? 1 : -1;
    return {
      // Stay above the promoted card while flying off.
      zIndex: VISIBLE + 1,
      x: sign * action.distance,
      rotate: sign * gesture.maxTilt * 1.5,
      opacity: 0,
      transition: {
        x: { ...spring.snappy, velocity: action.velocity },
        rotate: spring.snappy,
        opacity: { duration: dur.slow, ease: ease.out },
      },
    };
  },
};

function Card({ depth, action, restored, progress, reduced, onRelease, children }: CardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-TILT_RANGE, TILT_RANGE], [-gesture.maxTilt, gesture.maxTilt]);
  const rise = useMotionValue(0);
  const riseScale = useTransform(rise, (r) => 1 + (r * RISE * DEPTH_SCALE) / depthScale(1));
  const riseY = useTransform(rise, (r) => r * RISE * DEPTH_LIFT);
  const dragged = useRef(false);
  const dragTarget = useRef<HTMLDivElement>(null);
  // A card that is flying off is gone as far as assistive tech is concerned.
  const isPresent = useIsPresent();
  const isTop = depth === 0 && isPresent;

  // The card directly behind the top one follows the drag.
  useMotionValueEvent(progress, "change", (p) => {
    if (depth === 1) rise.set(p);
  });
  // Once promoted, let the borrowed rise settle into the real position, continuously.
  useEffect(() => {
    if (depth !== 1 && rise.get() !== 0) animate(rise, 0, reduced ? { duration: 0 } : spring.snappy);
  }, [depth, rise, reduced]);

  useMotionValueEvent(x, "change", (v) => {
    if (!isTop) return;
    const width = (dragTarget.current?.offsetWidth ?? 400) * gesture.dismissDistance;
    progress.set(Math.min(1, Math.abs(v) / width));
  });

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const width = dragTarget.current?.offsetWidth ?? 400;
    const vx = info.velocity.x;
    const dx = x.get();
    const direction: SwipeDirection = (Math.abs(vx) > gesture.flingVelocity ? vx : dx) > 0 ? "right" : "left";
    const flung = Math.abs(vx) > gesture.flingVelocity && Math.sign(vx) === Math.sign(dx || vx);
    if (flung || Math.abs(dx) > width * gesture.dismissDistance) {
      onRelease(direction, vx);
    } else {
      animate(x, 0, { ...spring.soft, velocity: vx });
    }
  };

  // Two layers so each transform gets the right origin: the outer one steps through
  // depth (scaled from the top edge so cards behind peek out), the inner one is
  // dragged and tilts around a pivot below the card, like it's held at the bottom.
  return (
    <motion.div
      custom={action}
      variants={variants}
      initial={reduced ? { opacity: 0 } : enterFrom(action, restored, depth)}
      animate={
        reduced
          ? { opacity: 1, scale: 1, y: 0, x: 0 }
          : { opacity: 1, scale: depthScale(depth), y: -DEPTH_LIFT * depth, x: 0 }
      }
      exit={reduced ? { opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } } : "exit"}
      transition={
        reduced
          ? { duration: dur.fast, ease: ease.out }
          : restored
            ? spring.soft
            : spring.snappy
      }
      aria-hidden={isTop ? undefined : true}
      inert={!isTop}
      data-depth={depth}
      data-swipe-card=""
      className="absolute inset-0"
      style={{ originY: 0, zIndex: VISIBLE - depth }}
    >
      <motion.div
        ref={dragTarget}
        data-swipe-drag=""
        drag={isTop && !reduced ? "x" : false}
        dragMomentum={false}
        onDragStart={() => {
          dragged.current = false;
        }}
        onDrag={(_, info) => {
          if (Math.abs(info.offset.x) > gesture.clickSlop) dragged.current = true;
        }}
        onDragEnd={handleDragEnd}
        onClickCapture={(event) => {
          if (dragged.current) {
            event.preventDefault();
            event.stopPropagation();
            dragged.current = false;
          }
        }}
        className={cn(
          "h-full touch-pan-y select-none",
          isTop && !reduced && "cursor-grab active:cursor-grabbing",
        )}
        style={{ x, rotate: reduced ? 0 : rotate, originY: 1.4 }}
      >
        <motion.div
          className="h-full overflow-hidden rounded-su-xl border border-su-border bg-su-surface shadow-su-md"
          style={{ scale: riseScale, y: riseY, originY: 0 }}
        >
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
