"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useIsPresent,
  useMotionValue,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "motion/react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, gesture, radius, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";
import { useHydrated } from "@/lib/use-hydrated";

/** Artwork slide on navigation, px. Proposed token: a short, carousel-sized travel. */
const NAV_SLIDE = distance.navSlide;
/** A dragged artwork shrinks toward this scale... */
const DRAG_SCALE_MIN = gesture.dragScaleMin;
/** ...over this much downward drag, px. The scrim fades over the same range. */
const DRAG_RANGE = gesture.dragRange;
/** Caption and controls wait until the morph has mostly landed. */
const CAPTION_DELAY = spring.layout.duration * 0.6;
/** On close the lightbox layer stays mounted this long so the morph finishes above the scrim. */
const MORPH_HOLD = spring.layout.duration;
/** Vertical space reserved for the caption and controls under the artwork. Layout, not timing. */
const RESERVE = "15rem";

const DEFAULT_RATIO = 4 / 5;
const FOCUSABLE = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

export interface ArtGalleryProps<T> extends Omit<ComponentPropsWithoutRef<"ul">, "children"> {
  /** Artworks in order. */
  items: readonly T[];
  /** Stable key for an item. */
  getKey: (item: T) => string;
  /** Accessible name for the thumbnail button and the open dialog, e.g. "Title, Artist". */
  getLabel: (item: T) => string;
  /** The artwork. It fills its box: give images `size-full object-cover`. */
  renderArtwork: (item: T) => ReactNode;
  /** Optional caption, under the thumbnail (`"grid"`) and in the lightbox (`"lightbox"`). */
  renderCaption?: (item: T, view: "grid" | "lightbox") => ReactNode;
  /** Width / height of an artwork. Shared by thumbnail and lightbox so the morph never distorts. Default 4/5. */
  getAspectRatio?: (item: T) => number;
  /** Index of the open artwork, `null` when closed (controlled). */
  openIndex?: number | null;
  /** Initially open artwork (uncontrolled). Default `null`. */
  defaultOpenIndex?: number | null;
  /** Called when an artwork opens, changes, or the lightbox closes (`null`). */
  onOpenIndexChange?: (index: number | null) => void;
  /** Accessible names for the lightbox buttons. */
  labels?: { close?: string; previous?: string; next?: string };
}

/**
 * A grid of artworks that open into a lightbox through a shared-element morph.
 * Arrow keys move between works; drag down, Escape or the scrim close it.
 */
export function ArtGallery<T>({
  items,
  getKey,
  getLabel,
  renderArtwork,
  renderCaption,
  getAspectRatio,
  openIndex: openIndexProp,
  defaultOpenIndex = null,
  onOpenIndexChange,
  labels,
  className,
  ...rest
}: ArtGalleryProps<T>) {
  const { reduced } = useMotionPreference();
  const hydrated = useHydrated();
  const layoutPrefix = useId();
  const [openIndex, setOpenIndex] = useControllableState<number | null>({
    value: openIndexProp,
    defaultValue: defaultOpenIndex,
    onChange: onOpenIndexChange,
  });
  const [dir, setDir] = useState<1 | -1>(1);
  const dragY = useMotionValue(0);
  const overlayRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef(new Map<string, HTMLButtonElement>());
  const lastKeyRef = useRef<string | null>(null);

  const index = openIndex !== null && openIndex >= 0 && openIndex < items.length ? openIndex : null;
  const current = index === null ? undefined : items[index];
  const isOpen = current !== undefined;
  const currentKey = current === undefined ? null : getKey(current);
  const ratio = (item: T) => getAspectRatio?.(item) ?? DEFAULT_RATIO;
  const layoutId = (key: string) => `${layoutPrefix}-art-${key}`;

  useEffect(() => {
    if (currentKey !== null) lastKeyRef.current = currentKey;
  }, [currentKey]);

  // While open: everything else in <body> is inert and the page doesn't scroll.
  // On close: restore, then return focus to the thumbnail of the artwork last shown.
  useEffect(() => {
    if (!isOpen || !hydrated) return;
    const overlay = overlayRef.current;
    const thumbs = thumbsRef.current;
    const lastKey = lastKeyRef;
    const inerted = Array.from(document.body.children).filter(
      (el) => el !== overlay && !el.hasAttribute("inert"),
    );
    inerted.forEach((el) => el.setAttribute("inert", ""));
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      inerted.forEach((el) => el.removeAttribute("inert"));
      html.style.overflow = overflow;
      const key = lastKey.current;
      if (key !== null) thumbs.get(key)?.focus({ preventScroll: true });
    };
  }, [isOpen, hydrated]);

  const open = (i: number) => {
    dragY.set(0);
    setDir(1);
    setOpenIndex(i);
  };
  const close = () => setOpenIndex(null);
  const navigate = (delta: 1 | -1) => {
    if (index === null) return;
    const next = Math.min(items.length - 1, Math.max(0, index + delta));
    if (next === index) return;
    setDir(delta);
    setOpenIndex(next);
  };

  return (
    <ul
      className={cn("grid grid-cols-2 items-end gap-x-6 gap-y-10 sm:grid-cols-3", className)}
      {...rest}
    >
      {items.map((item, i) => {
        const key = getKey(item);
        // The open artwork lives in the lightbox; its grid slot keeps its size.
        const hidden = !reduced && i === index;
        // Shared ids only while closed, so navigating never morphs from the grid.
        const shared = !reduced && !isOpen;
        return (
          <li key={key} className="flex min-w-0 flex-col gap-3">
            <button
              ref={(el) => {
                if (el) thumbsRef.current.set(key, el);
                else thumbsRef.current.delete(key);
              }}
              type="button"
              aria-label={getLabel(item)}
              aria-haspopup="dialog"
              data-art-thumb={key}
              onClick={() => open(i)}
              className="relative block w-full cursor-zoom-in rounded-su-lg outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-bg"
              style={{ aspectRatio: ratio(item) }}
            >
              {!hidden && (
                <motion.span
                  key={shared ? "shared" : "plain"}
                  layoutId={shared ? layoutId(key) : undefined}
                  data-art-thumb-art=""
                  className="absolute inset-0 block overflow-hidden bg-su-surface shadow-su-sm"
                  style={{ borderRadius: radius.lg }}
                  transition={{ layout: spring.layout }}
                >
                  {renderArtwork(item)}
                </motion.span>
              )}
            </button>
            {renderCaption?.(item, "grid")}
          </li>
        );
      })}

      {hydrated &&
        createPortal(
          <div ref={overlayRef} data-art-gallery-overlay="">
            <AnimatePresence>
              {isOpen && index !== null && [
                <Scrim key="scrim" reduced={reduced} dragY={dragY} />,
                <Lightbox
                  key="lightbox"
                  items={items}
                  index={index}
                  dir={dir}
                  reduced={reduced}
                  dragY={dragY}
                  getKey={getKey}
                  getLabel={getLabel}
                  renderArtwork={renderArtwork}
                  renderCaption={renderCaption}
                  ratio={ratio}
                  layoutId={layoutId}
                  labels={labels}
                  onClose={close}
                  onNavigate={navigate}
                />,
              ]}
            </AnimatePresence>
          </div>,
          document.body,
        )}
    </ul>
  );
}

function Scrim({ reduced, dragY }: { reduced: boolean; dragY: MotionValue<number> }) {
  const fade = useTransform(dragY, [0, DRAG_RANGE], [1, 0.25]);
  const enter = reduced ? dur.fast : dur.slow;
  return (
    <motion.div
      aria-hidden
      data-art-gallery-scrim=""
      className="fixed inset-0 z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: enter, ease: ease.out } }}
      exit={{ opacity: 0, transition: { duration: exitDur(enter), ease: ease.out } }}
    >
      <motion.div
        className="absolute inset-0 bg-su-scrim backdrop-blur-[20px] backdrop-saturate-[1.4]"
        style={{ opacity: reduced ? 1 : fade }}
      />
    </motion.div>
  );
}

interface LightboxProps<T> {
  items: readonly T[];
  index: number;
  dir: 1 | -1;
  reduced: boolean;
  dragY: MotionValue<number>;
  getKey: (item: T) => string;
  getLabel: (item: T) => string;
  renderArtwork: (item: T) => ReactNode;
  renderCaption: ((item: T, view: "grid" | "lightbox") => ReactNode) | undefined;
  ratio: (item: T) => number;
  layoutId: (key: string) => string;
  labels: ArtGalleryProps<T>["labels"];
  onClose: () => void;
  onNavigate: (delta: 1 | -1) => void;
}

const navVariants = {
  enter: (dir: number) => ({ x: dir * NAV_SLIDE, opacity: 0, zIndex: 1 }),
  center: {
    x: 0,
    opacity: 1,
    filter: "blur(0px)",
    zIndex: 1,
    transition: { x: spring.snappy, opacity: { duration: dur.base, ease: ease.out } },
  },
  exit: (dir: number) => ({
    x: -dir * NAV_SLIDE,
    opacity: 0,
    filter: `blur(${distance.crossfadeBlur}px)`,
    zIndex: 0,
    transition: { duration: exitDur(dur.base), ease: ease.out },
  }),
};

const reducedNavVariants = {
  enter: { opacity: 0, zIndex: 1 },
  center: { opacity: 1, zIndex: 1, transition: { duration: dur.fast, ease: ease.out } },
  exit: { opacity: 0, zIndex: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } },
};

function Lightbox<T>({
  items,
  index,
  dir,
  reduced,
  dragY,
  getKey,
  getLabel,
  renderArtwork,
  renderCaption,
  ratio,
  layoutId,
  labels,
  onClose,
  onNavigate,
}: LightboxProps<T>) {
  const present = useIsPresent();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  /** Set while a drag is in progress so the click that ends it doesn't close the lightbox. */
  const draggedRef = useRef(false);
  const item = items[index] as T;
  const key = getKey(item);
  const label = getLabel(item);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") onClose();
    else if (event.key === "ArrowRight") onNavigate(1);
    else if (event.key === "ArrowLeft") onNavigate(-1);
    else if (event.key === "Tab") trapTab(event, dialogRef);
    else return;
    if (event.key !== "Tab") event.preventDefault();
  };

  const closeOnBackdrop = (event: MouseEvent<HTMLElement>) => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    if (event.target === event.currentTarget) onClose();
  };

  const chrome = {
    initial: { opacity: 0 },
    animate: present
      ? { opacity: 1, transition: { duration: reduced ? dur.fast : dur.base, delay: reduced ? 0 : CAPTION_DELAY, ease: ease.out } }
      : { opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } },
  };

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      aria-hidden={present ? undefined : true}
      inert={!present}
      tabIndex={-1}
      data-art-gallery-dialog=""
      className="fixed inset-0 z-50 flex flex-col items-center px-4 pt-16 pb-6 outline-none sm:px-16"
      initial={reduced ? { opacity: 0 } : false}
      animate={{ opacity: 1, transition: { duration: dur.fast, ease: ease.out } }}
      exit={{
        opacity: 0,
        transition: { duration: exitDur(dur.fast), delay: reduced ? 0 : MORPH_HOLD, ease: ease.out },
      }}
      onKeyDown={handleKeyDown}
      onPointerDownCapture={() => {
        draggedRef.current = false;
      }}
      onClick={closeOnBackdrop}
    >
      <motion.div {...chrome} className="absolute top-4 right-4">
        <IconButton ref={closeRef} label={labels?.close ?? "Close"} onClick={onClose}>
          <path d="M6 6l12 12M18 6L6 18" />
        </IconButton>
      </motion.div>

      <div className="grid min-h-0 w-full flex-1 place-items-center" onClick={closeOnBackdrop}>
        <AnimatePresence initial={false} custom={dir}>
          <Artwork
            key={key}
            dir={dir}
            reduced={reduced}
            ratio={ratio(item)}
            layoutId={reduced ? undefined : layoutId(key)}
            dragY={dragY}
            draggedRef={draggedRef}
            onClose={onClose}
          >
            {renderArtwork(item)}
          </Artwork>
        </AnimatePresence>
      </div>

      <motion.div {...chrome} className="flex w-full max-w-xl flex-col items-center gap-4 pt-6 text-center">
        {renderCaption && (
          <div className="w-full rounded-su-lg border border-su-border bg-su-surface/85 px-5 py-3 shadow-su-sm backdrop-blur-[20px] backdrop-saturate-[1.4]">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={key}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: dur.fast, ease: ease.out } }}
                exit={{ opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
              >
                {renderCaption(item, "lightbox")}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
        <div className="flex items-center gap-4">
          <IconButton label={labels?.previous ?? "Previous"} onClick={() => onNavigate(-1)} disabled={index === 0}>
            <path d="M15 5l-7 7 7 7" />
          </IconButton>
          <span aria-hidden className="min-w-14 text-sm tabular-nums text-su-muted">
            {index + 1} / {items.length}
          </span>
          <IconButton
            label={labels?.next ?? "Next"}
            onClick={() => onNavigate(1)}
            disabled={index === items.length - 1}
          >
            <path d="M9 5l7 7-7 7" />
          </IconButton>
        </div>
      </motion.div>

      <p role="status" className="sr-only">
        {`${label} — ${index + 1} of ${items.length}`}
      </p>
    </motion.div>
  );
}

function trapTab(event: KeyboardEvent<HTMLElement>, dialogRef: RefObject<HTMLElement | null>) {
  const dialog = dialogRef.current;
  if (!dialog) return;
  const nodes = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  if (!first || !last) {
    event.preventDefault();
    return;
  }
  const activeEl = document.activeElement;
  if (event.shiftKey && (activeEl === first || !dialog.contains(activeEl) || activeEl === dialog)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (activeEl === last || !dialog.contains(activeEl) || activeEl === dialog)) {
    event.preventDefault();
    first.focus();
  }
}

interface ArtworkProps {
  dir: 1 | -1;
  reduced: boolean;
  ratio: number;
  layoutId: string | undefined;
  dragY: MotionValue<number>;
  draggedRef: RefObject<boolean>;
  onClose: () => void;
  children: ReactNode;
}

function Artwork({ dir, reduced, ratio, layoutId, dragY, draggedRef, onClose, children }: ArtworkProps) {
  const ref = useRef<HTMLDivElement>(null);
  const dragScale = useTransform(dragY, [0, DRAG_RANGE], [1, DRAG_SCALE_MIN]);

  const handlePan = (_: unknown, info: PanInfo) => {
    const dy = info.offset.y;
    dragY.set(dy > 0 ? dy : dy * gesture.rubberBand);
    if (Math.abs(dy) > gesture.clickSlop) draggedRef.current = true;
  };

  const handlePanEnd = (_: unknown, info: PanInfo) => {
    const height = ref.current?.offsetHeight ?? 400;
    const vy = info.velocity.y;
    const dy = dragY.get();
    const flungDown = vy > gesture.flingVelocity;
    const flungUp = vy < -gesture.flingVelocity;
    if (flungDown || (!flungUp && dy > height * gesture.dismissDistance)) onClose();
    else animate(dragY, 0, { ...spring.snappy, velocity: vy });
  };

  return (
    <motion.div
      ref={ref}
      layoutId={layoutId}
      custom={dir}
      variants={reduced ? reducedNavVariants : navVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ layout: spring.layout }}
      onPan={reduced ? undefined : handlePan}
      onPanEnd={reduced ? undefined : handlePanEnd}
      data-art-gallery-artwork=""
      className={cn(
        "col-start-1 row-start-1 overflow-hidden bg-su-surface shadow-su-md select-none",
        !reduced && "cursor-grab touch-none active:cursor-grabbing",
      )}
      style={{
        borderRadius: radius.xl,
        aspectRatio: ratio,
        width: `min(100%, calc((100svh - ${RESERVE}) * ${ratio}))`,
        y: reduced ? 0 : dragY,
        scale: reduced ? 1 : dragScale,
      }}
    >
      {children}
    </motion.div>
  );
}

interface IconButtonProps extends Omit<ComponentPropsWithoutRef<"button">, "children"> {
  label: string;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

function IconButton({ label, children, className, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "inline-flex size-11 cursor-pointer items-center justify-center rounded-full outline-none",
        "border border-su-border bg-su-surface/80 text-su-fg shadow-su-sm backdrop-blur-[20px] backdrop-saturate-[1.4]",
        "transition-[background-color,opacity] duration-(--su-dur-fast) ease-su-standard hover:bg-su-surface",
        "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className,
      )}
      {...props}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </button>
  );
}
