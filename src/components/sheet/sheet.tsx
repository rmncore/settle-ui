"use client";

import {
  AnimatePresence,
  motion,
  useDragControls,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "motion/react";
import {
  createContext,
  useContext,
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type PointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { useHydrated } from "@/lib/use-hydrated";
import { useModalLayer } from "@/lib/use-modal-layer";
import { useControllableState } from "@/lib/use-controllable-state";
import { dur, ease, exitDur, gesture } from "@/lib/motion/tokens";

export type SheetSide = "bottom" | "right" | "left" | "top";

interface SheetContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
}

const SheetContext = createContext<SheetContextValue | null>(null);

function useSheet(part: string) {
  const ctx = useContext(SheetContext);
  if (!ctx) throw new Error(`Sheet.${part} must be used inside Sheet.Root`);
  return ctx;
}

export interface SheetRootProps {
  /** Open (controlled). Pair with `onOpenChange`. */
  open?: boolean;
  /** Initially open when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the sheet asks to open or close (trigger, Escape, scrim, drag, Close). */
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

function Root({ open: openProp, defaultOpen = false, onOpenChange, children }: SheetRootProps) {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  const id = useId();
  return (
    <SheetContext.Provider value={{ open, setOpen, titleId: `${id}-title`, descriptionId: `${id}-desc` }}>
      {children}
    </SheetContext.Provider>
  );
}

export type SheetTriggerProps = Omit<ComponentPropsWithoutRef<"button">, "type">;

function Trigger({ className, onClick, ...rest }: SheetTriggerProps) {
  const ctx = useSheet("Trigger");
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={ctx.open}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) ctx.setOpen(true);
      }}
      className={className}
      {...rest}
    />
  );
}

export interface SheetContentProps
  extends Omit<
    ComponentPropsWithoutRef<"div">,
    "role" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
  > {
  /** The edge it slides from. Default `bottom`. */
  side?: SheetSide;
  /** Show the grab handle (bottom and top sheets). Default `true`. */
  handle?: boolean;
}

const AXIS: Record<SheetSide, "x" | "y"> = { bottom: "y", top: "y", left: "x", right: "x" };
/** +1 when dismissing moves toward positive x/y. */
const OUT: Record<SheetSide, 1 | -1> = { bottom: 1, right: 1, top: -1, left: -1 };

const PLACEMENT: Record<SheetSide, string> = {
  bottom: "inset-x-0 bottom-0 max-h-[calc(100svh-3rem)] rounded-t-su-xl pb-[env(safe-area-inset-bottom)]",
  top: "inset-x-0 top-0 max-h-[calc(100svh-3rem)] rounded-b-su-xl",
  // Physical sides: "right" means right in RTL too (the transform is physical).
  right: "inset-y-0 right-0 w-[min(26rem,calc(100vw-3rem))] rounded-l-su-xl",
  left: "inset-y-0 left-0 w-[min(26rem,calc(100vw-3rem))] rounded-r-su-xl",
};

/** Elements a drag should never start from. */
const NO_DRAG = "input, textarea, select, [contenteditable='true'], [data-sheet-no-drag]";

function Content({ side = "bottom", handle = true, className, children, ...rest }: SheetContentProps) {
  const ctx = useSheet("Content");
  const hydrated = useHydrated();
  const { reduced } = useMotionPreference();
  const layerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const controls = useDragControls();
  const axis = AXIS[side];
  const out = OUT[side];

  useModalLayer(ctx.open && hydrated, layerRef, { onEscape: () => ctx.setOpen(false) });

  // Drag offset along the axis; the scrim lightens as the sheet is pulled away.
  const offset = useMotionValue(0);
  const scrimOpacity = useTransform(offset, (v) => {
    const size = panelRef.current?.[axis === "y" ? "offsetHeight" : "offsetWidth"] ?? 1;
    return 1 - Math.min(1, Math.max(0, (v * out) / size));
  });

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const target = event.target as HTMLElement;
    if (target.closest(NO_DRAG)) return;
    // Don't steal a scroll: inside scrolled content, only drag from the top/start.
    const scroller = target.closest<HTMLElement>("[data-sheet-scroll]");
    if (scroller && (axis === "y" ? scroller.scrollTop > 0 : false)) return;
    controls.start(event);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const size = panelRef.current?.[axis === "y" ? "offsetHeight" : "offsetWidth"] ?? 1;
    const v = info.velocity[axis] * out;
    const d = info.offset[axis] * out;
    if (v > gesture.flingVelocity || (v > -gesture.flingVelocity && d > size * gesture.dismissDistance)) {
      ctx.setOpen(false);
    }
  };

  const hidden = `${out * 100}%`;
  const at = (v: string | number) => (axis === "x" ? { x: v } : { y: v });
  const enter = { duration: dur.slow, ease: ease.drawer };
  const leave = { duration: exitDur(dur.slow), ease: ease.drawer };

  if (!hydrated) return null;
  return createPortal(
    <AnimatePresence>
      {ctx.open && (
        <div ref={layerRef} key="sheet" data-sheet-layer="" className="fixed inset-0 z-50">
          {/* Outer layer fades in/out; inner layer lightens with the drag. */}
          <motion.div
            aria-hidden
            data-sheet-scrim=""
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: reduced ? { duration: dur.fast } : enter }}
            exit={{ opacity: 0, transition: reduced ? { duration: exitDur(dur.fast) } : leave }}
            onClick={() => ctx.setOpen(false)}
          >
            <motion.div className="absolute inset-0 bg-su-scrim" style={{ opacity: scrimOpacity }} />
          </motion.div>
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={ctx.titleId}
            aria-describedby={ctx.descriptionId}
            tabIndex={-1}
            data-sheet-panel=""
            data-side={side}
            className={cn(
              "absolute flex flex-col border border-su-border bg-su-surface text-su-fg shadow-su-md outline-none",
              PLACEMENT[side],
              className,
            )}
            initial={reduced ? { opacity: 0 } : at(hidden)}
            animate={reduced ? { opacity: 1, transition: { duration: dur.fast, ease: ease.out } } : { ...at(0), transition: enter }}
            exit={reduced ? { opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } } : { ...at(hidden), transition: leave }}
            drag={reduced ? false : axis}
            dragListener={false}
            dragControls={controls}
            dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
            // Free toward dismissal, rubber-banded the other way.
            dragElastic={
              axis === "y"
                ? out > 0 ? { top: gesture.rubberBand, bottom: 1 } : { top: 1, bottom: gesture.rubberBand }
                : out > 0 ? { left: gesture.rubberBand, right: 1 } : { left: 1, right: gesture.rubberBand }
            }
            dragMomentum={false}
            onDrag={(_, info) => offset.set(info.offset[axis])}
            onDragEnd={(event, info) => {
              onDragEnd(event, info);
              offset.set(0);
            }}
            onPointerDown={startDrag}
            {...rest}
          >
            {handle && AXIS[side] === "y" && (
              <div
                aria-hidden
                className={cn(
                  "flex h-6 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing",
                  side === "top" && "order-last",
                )}
              >
                <span className="h-1 w-9 rounded-full bg-su-border" />
              </div>
            )}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Title({ className, ...rest }: ComponentPropsWithoutRef<"h2">) {
  const ctx = useSheet("Title");
  return <h2 id={ctx.titleId} className={cn("text-lg font-semibold tracking-[-0.01em]", className)} {...rest} />;
}

function Description({ className, ...rest }: ComponentPropsWithoutRef<"p">) {
  const ctx = useSheet("Description");
  return <p id={ctx.descriptionId} className={cn("text-sm text-su-muted", className)} {...rest} />;
}

function Close({ className, onClick, ...rest }: Omit<ComponentPropsWithoutRef<"button">, "type">) {
  const ctx = useSheet("Close");
  return (
    <button
      type="button"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) ctx.setOpen(false);
      }}
      className={className}
      {...rest}
    />
  );
}

/** A scrollable region inside the sheet; drags only start from it when it's scrolled to the top. */
function Body({ className, ...rest }: ComponentPropsWithoutRef<"div">) {
  return <div data-sheet-scroll="" className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", className)} {...rest} />;
}

/**
 * A modal panel that slides in from an edge on the drawer curve and can be
 * dragged back out. Release decides by velocity first, then distance. Focus is
 * trapped, the page is inert, Escape and the scrim close it.
 */
export const Sheet = { Root, Trigger, Content, Title, Description, Close, Body };
