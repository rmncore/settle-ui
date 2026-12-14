"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, follow, magnify, scale } from "@/lib/motion/tokens";

interface ItemHandle {
  el: HTMLElement;
  scale: MotionValue<number>;
  x: MotionValue<number>;
}

interface DockContextValue {
  size: number;
  reduced: boolean;
  register: (handle: ItemHandle) => () => void;
  /** Point the lens at an item (keyboard focus), or release it with `null`. */
  focusItem: (el: HTMLElement | null) => void;
}

const DockContext = createContext<DockContextValue | null>(null);

function useDock() {
  const ctx = useContext(DockContext);
  if (!ctx) throw new Error("Dock.Item must be used inside Dock.Root");
  return ctx;
}

/** Cosine falloff: 1 at distance 0, 0 at `radius` and beyond. */
export function falloff(distance: number, radius: number) {
  if (distance >= radius) return 0;
  return (Math.cos((Math.PI * distance) / radius) + 1) / 2;
}

function restCenter(el: HTMLElement) {
  // offsetLeft ignores transforms, so this is the true rest position.
  const li = el.parentElement ?? el;
  return li.offsetLeft + li.offsetWidth / 2;
}

export interface DockRootProps extends ComponentPropsWithoutRef<"nav"> {
  /** Tile size in px at rest. Keep ≥ 44 for touch targets. */
  size?: number;
}

/** Space around and between tiles, px. Layout constants, not motion values. */
const PAD = 8;
const GAP = 8;

function Root({ size = 48, className, children, ...rest }: DockRootProps) {
  const { reduced, canHover } = useMotionPreference();
  const listRef = useRef<HTMLUListElement>(null);
  const items = useRef(new Set<ItemHandle>());

  const pointerX = useMotionValue(0);
  const smoothX = useSpring(pointerX, follow.snappy);
  const strengthTarget = useMotionValue(0);
  const strength = useSpring(strengthTarget, follow.soft);

  // The bar is drawn wider than it can ever get and clipped back to its live width,
  // so its rounded ends never distort (a scaleX would squash them).
  const maxExtra = Math.ceil(size * (magnify.scale - 1) * magnify.radius * 2);
  const inset = useMotionValue(maxExtra / 2);
  const radius = size / 2 + PAD;
  const outerClip = useMotionTemplate`inset(0px ${inset}px 0px ${inset}px round ${radius}px)`;
  const innerInset = useTransform(inset, (v) => v + 1);
  const innerClip = useMotionTemplate`inset(1px ${innerInset}px 1px ${innerInset}px round ${radius - 1}px)`;

  const update = useCallback(() => {
    const k = strength.get();
    const px = smoothX.get();
    const list = Array.from(items.current).sort((a, b) =>
      a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );
    const extras = list.map(
      (item) =>
        (magnify.scale - 1) * k * falloff(Math.abs(px - restCenter(item.el)) / size, magnify.radius) * size,
    );
    const total = extras.reduce((a, b) => a + b, 0);
    let before = 0;
    list.forEach((item, i) => {
      const extra = extras[i] ?? 0;
      item.scale.set(1 + extra / size);
      item.x.set(before + extra / 2 - total / 2);
      before += extra;
    });
    inset.set((maxExtra - total) / 2);
  }, [inset, maxExtra, size, smoothX, strength]);

  useMotionValueEvent(smoothX, "change", update);
  useMotionValueEvent(strength, "change", update);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(list);
    return () => ro.disconnect();
  }, [update]);

  const pointAt = useCallback(
    (x: number) => {
      // Entering from outside: start the smoothed pointer where the pointer is, then ease strength in.
      if (strength.get() < 0.01) smoothX.jump(x);
      pointerX.set(x);
      strengthTarget.set(1);
    },
    [pointerX, smoothX, strength, strengthTarget],
  );

  const register = useCallback(
    (handle: ItemHandle) => {
      items.current.add(handle);
      update();
      return () => {
        items.current.delete(handle);
        update();
      };
    },
    [update],
  );

  const ctx = useMemo<DockContextValue>(
    () => ({
      size,
      reduced,
      register,
      focusItem: (el) => {
        if (reduced) return;
        if (el) pointAt(restCenter(el));
        else strengthTarget.set(0);
      },
    }),
    [size, reduced, register, pointAt, strengthTarget],
  );

  const track = (clientX: number, pointerType: string) => {
    const list = listRef.current;
    if (!list || pointerType !== "mouse" || !canHover || reduced) return;
    pointAt(clientX - list.getBoundingClientRect().left);
  };

  return (
    <DockContext.Provider value={ctx}>
      <nav className={cn("relative inline-flex", className)} {...rest}>
        <motion.div
          aria-hidden
          data-dock-bar=""
          className="absolute inset-y-0 bg-su-border"
          style={{ left: -maxExtra / 2, right: -maxExtra / 2, clipPath: outerClip }}
        />
        <motion.div
          aria-hidden
          className="absolute inset-y-0 bg-su-surface"
          style={{ left: -maxExtra / 2, right: -maxExtra / 2, clipPath: innerClip }}
        />
        <ul
          ref={listRef}
          className="relative flex items-end"
          style={{ padding: PAD, gap: GAP }}
          onPointerEnter={(e) => track(e.clientX, e.pointerType)}
          onPointerMove={(e) => track(e.clientX, e.pointerType)}
          onPointerLeave={() => strengthTarget.set(0)}
        >
          {children}
        </ul>
      </nav>
    </DockContext.Provider>
  );
}

export interface DockItemProps
  extends Omit<
    HTMLAttributes<HTMLElement>,
    "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
  > {
  /** Visible label and accessible name. */
  label: string;
  /** Renders a link when set; otherwise a button. */
  href?: string;
  /** Marks the current destination: shows a dot and sets `aria-current="page"` on links. */
  active?: boolean;
  /** The icon. Rendered `aria-hidden`; `label` names the item. */
  children: ReactNode;
}

function Item({ label, href, active, className, children, onFocus, onBlur, onPointerEnter, onPointerLeave, ...rest }: DockItemProps) {
  const ctx = useDock();
  const scaleMv = useMotionValue(1);
  const x = useMotionValue(0);
  // Keep the label just above the tile's magnified top edge.
  const lift = useTransform(scaleMv, (s) => -(s - 1) * ctx.size);
  const ref = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const showLabel = hovered || focused;

  const { register } = ctx;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    return register({ el, scale: scaleMv, x });
  }, [register, scaleMv, x]);

  const props = {
    ...rest,
    "aria-label": label,
    "data-dock-item": "",
    className: cn(
      "relative flex cursor-pointer items-center justify-center rounded-su-md outline-none",
      "bg-su-bg text-su-fg ring-1 ring-su-border",
      "focus-visible:ring-2 focus-visible:ring-su-accent",
      "[&_svg]:size-[55%]",
      className,
    ),
    style: { width: ctx.size, height: ctx.size, scale: scaleMv, x, originY: 1 },
    whileTap: ctx.reduced ? undefined : { scale: scale.press },
    transition: { duration: dur.instant, ease: ease.out },
    onPointerEnter: (e: PointerEvent<HTMLElement>) => {
      onPointerEnter?.(e);
      setHovered(true);
    },
    onPointerLeave: (e: PointerEvent<HTMLElement>) => {
      onPointerLeave?.(e);
      setHovered(false);
    },
    onFocus: (e: FocusEvent<HTMLElement>) => {
      onFocus?.(e);
      setFocused(true);
      if (e.currentTarget.matches(":focus-visible")) ctx.focusItem(e.currentTarget);
    },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      onBlur?.(e);
      setFocused(false);
      ctx.focusItem(null);
    },
  };

  const content = (
    <>
      <span aria-hidden className="contents">
        {children}
      </span>
      {active && <span aria-hidden className="absolute -bottom-2 size-1 rounded-full bg-su-muted" />}
    </>
  );

  return (
    <li className="relative flex">
      <motion.span
        aria-hidden
        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2.5 -translate-x-1/2"
        style={{ x, y: lift }}
      >
        <AnimatePresence>
          {showLabel && (
            <motion.span
              data-dock-label=""
              className="block whitespace-nowrap rounded-su-sm border border-su-border bg-su-surface px-2.5 py-1 text-xs font-medium text-su-fg shadow-su-sm"
              initial={{ opacity: 0, y: ctx.reduced ? 0 : 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
              transition={{ duration: dur.fast, ease: ease.out }}
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
      {href ? (
        <motion.a
          ref={ref as Ref<HTMLAnchorElement>}
          href={href}
          aria-current={active ? "page" : undefined}
          {...props}
        >
          {content}
        </motion.a>
      ) : (
        <motion.button ref={ref as Ref<HTMLButtonElement>} type="button" {...props}>
          {content}
        </motion.button>
      )}
    </li>
  );
}

/** App-style shortcuts that magnify like a lens under the pointer or keyboard focus. */
export const Dock = { Root, Item };
