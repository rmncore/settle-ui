"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import {
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, follow, gesture, scale } from "@/lib/motion/tokens";

/**
 * Horizontal speed (px/s) of the smoothed frame that reaches full tilt.
 * Proposed token (`tilt.velocity`): a brisk sweep across a row leans the frame fully,
 * ordinary movement barely moves it.
 */
const TILT_VELOCITY = gesture.tiltVelocity;
/** Incoming image slide, % of frame height. Layout distance, not timing. */
const SWAP_SLIDE = 14;
/** Keyboard / reduced-motion anchor: fraction of the list width from the inline start. */
const ANCHOR = 2 / 3;

export interface HoverImageProps<T>
  extends Omit<ComponentPropsWithoutRef<"div">, "children" | "onSelect"> {
  /** Rows in order. */
  items: readonly T[];
  /** Stable key for an item. */
  getKey: (item: T) => string;
  /** Row content. This text is the row's accessible name. */
  renderRow: (item: T) => ReactNode;
  /** Image shown in the floating frame. Decorative: rendered inside an `aria-hidden` layer. */
  renderMedia: (item: T) => ReactNode;
  /** Return a URL to render the row as a link; otherwise it is a button. */
  getHref?: (item: T) => string | undefined;
  /** Called when a row is activated. */
  onSelect?: (item: T) => void;
  /** Frame size in px. Default 260 × 325. */
  frameSize?: { width: number; height: number };
}

type Source = "pointer" | "focus";

interface Active {
  index: number;
  /** 1 when moving down the list, -1 when moving up. */
  dir: 1 | -1;
  source: Source;
}

const mediaVariants = {
  enter: (dir: number) => ({ opacity: 0, y: `${dir * SWAP_SLIDE}%`, zIndex: 1 }),
  center: {
    opacity: 1,
    y: "0%",
    filter: "blur(0px)",
    zIndex: 1,
    transition: { duration: dur.base, ease: ease.out },
  },
  exit: (dir: number) => ({
    opacity: 0,
    y: `${(-dir * SWAP_SLIDE) / 2}%`,
    filter: `blur(${distance.crossfadeBlur}px)`,
    zIndex: 0,
    transition: { duration: exitDur(dur.base), ease: ease.out },
  }),
};

const reducedMediaVariants = {
  enter: { opacity: 0, zIndex: 1 },
  center: { opacity: 1, zIndex: 1, transition: { duration: dur.fast, ease: ease.out } },
  exit: { opacity: 0, zIndex: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } },
};

/**
 * A typographic list whose rows reveal their image in a frame that trails the
 * pointer, tilts with its speed, and swaps images in the direction of travel.
 */
export function HoverImage<T>({
  items,
  getKey,
  renderRow,
  renderMedia,
  getHref,
  onSelect,
  frameSize = { width: 260, height: 325 },
  className,
  onPointerMove,
  onPointerLeave,
  ...rest
}: HoverImageProps<T>) {
  const { reduced, canHover } = useMotionPreference();
  const [active, setActive] = useState<Active | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Target position (relative to the list) and its smoothed follower.
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const x = useSpring(targetX, follow.soft);
  const y = useSpring(targetY, follow.soft);
  const velocityX = useVelocity(x);
  const tilt = useTransform(
    velocityX,
    [-TILT_VELOCITY, TILT_VELOCITY],
    [-gesture.maxTilt, gesture.maxTilt],
  );

  const moveTo = (px: number, py: number, jump: boolean) => {
    if (jump) {
      x.jump(px);
      y.jump(py);
    }
    targetX.set(px);
    targetY.set(py);
  };

  const anchorTo = (row: HTMLElement, jump: boolean) => {
    const root = rootRef.current;
    if (!root) return;
    const box = root.getBoundingClientRect();
    const rowBox = row.getBoundingClientRect();
    const rtl = getComputedStyle(root).direction === "rtl";
    const along = rtl ? 1 - ANCHOR : ANCHOR;
    moveTo(box.width * along, rowBox.top - box.top + rowBox.height / 2, jump);
  };

  const activate = (index: number, source: Source) =>
    setActive((prev) => {
      if (prev?.index === index && prev.source === source) return prev;
      const dir = prev && index < prev.index ? -1 : 1;
      return { index, dir, source };
    });

  const handleRowPointerEnter = (index: number, event: PointerEvent<HTMLElement>) => {
    if (!canHover || event.pointerType !== "mouse") return;
    if (reduced) {
      anchorTo(event.currentTarget, true);
    } else {
      const box = rootRef.current?.getBoundingClientRect();
      if (box) moveTo(event.clientX - box.left, event.clientY - box.top, active === null);
    }
    activate(index, "pointer");
  };

  const handleRootPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    if (!canHover || reduced || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    moveTo(event.clientX - box.left, event.clientY - box.top, false);
  };

  const handleRootPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(event);
    setActive((prev) => (prev?.source === "pointer" ? null : prev));
  };

  const handleRowFocus = (index: number, event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.matches(":focus-visible")) return;
    anchorTo(event.currentTarget, active === null || reduced);
    activate(index, "focus");
  };

  const handleRowBlur = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && rootRef.current?.contains(next)) return;
    setActive((prev) => (prev?.source === "focus" ? null : prev));
  };

  const activeItem = active ? items[active.index] : undefined;
  const { width, height } = frameSize;

  return (
    <div
      ref={rootRef}
      className={cn("relative", className)}
      onPointerMove={handleRootPointerMove}
      onPointerLeave={handleRootPointerLeave}
      {...rest}
    >
      <ul className="flex flex-col border-t border-su-border">
        {items.map((item, index) => {
          const href = getHref?.(item);
          const state = !activeItem ? "idle" : active?.index === index ? "active" : "inactive";
          const rowProps = {
            "data-state": state,
            "data-hover-image-row": "",
            className: cn(
              "flex min-h-11 w-full cursor-pointer items-baseline justify-between gap-6 py-5 text-start outline-none",
              "rounded-su-sm transition-colors duration-(--su-dur-fast) ease-su-standard",
              "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
              "data-[state=inactive]:text-su-muted",
            ),
            onPointerEnter: (e: PointerEvent<HTMLElement>) => handleRowPointerEnter(index, e),
            onFocus: (e: FocusEvent<HTMLElement>) => handleRowFocus(index, e),
            onBlur: handleRowBlur,
            onClick: () => onSelect?.(item),
          };
          return (
            <li key={getKey(item)} className="border-b border-su-border">
              {href !== undefined ? (
                <a href={href} {...rowProps}>
                  {renderRow(item)}
                </a>
              ) : (
                <button type="button" {...rowProps}>
                  {renderRow(item)}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <motion.div
        aria-hidden
        data-hover-image-frame=""
        data-follow={!reduced}
        className="pointer-events-none absolute top-0 left-0 z-10"
        style={{
          x,
          y,
          rotate: reduced ? 0 : tilt,
          width,
          height,
          marginLeft: -width / 2,
          marginTop: -height / 2,
        }}
      >
        <AnimatePresence>
          {active && activeItem !== undefined && (
            <motion.div
              key="frame"
              data-hover-image-surface=""
              className="relative size-full overflow-hidden rounded-su-lg border border-su-border bg-su-surface shadow-su-md"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter }}
              animate={{ opacity: 1, scale: 1 }}
              exit={
                reduced
                  ? { opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }
                  : { opacity: 0, scale: scale.enter, transition: { duration: exitDur(dur.base), ease: ease.out } }
              }
              transition={{ duration: reduced ? dur.fast : dur.base, ease: ease.out }}
            >
              <AnimatePresence initial={false} custom={active.dir}>
                <motion.div
                  key={getKey(activeItem)}
                  data-hover-image-media={getKey(activeItem)}
                  custom={active.dir}
                  variants={reduced ? reducedMediaVariants : mediaVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0"
                >
                  {renderMedia(activeItem)}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
