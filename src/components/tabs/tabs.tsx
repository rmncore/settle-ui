"use client";

import { AnimatePresence, LayoutGroup, motion, useAnimate } from "motion/react";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

interface TabsContextValue {
  value: string | undefined;
  select: (value: string) => void;
  baseId: string;
  reduced: boolean;
  canHover: boolean;
  /** +1 when the new tab is after the old one in the list, −1 before. */
  direction: 1 | -1;
  hovered: string | null;
  setHovered: (value: string | null) => void;
  registerOrder: (value: string, index: number) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs(part: string) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error(`Tabs.${part} must be used inside Tabs.Root`);
  return ctx;
}

const idFor = (base: string, kind: "tab" | "panel", value: string) =>
  `${base}-${kind}-${value.replace(/\s+/g, "-")}`;

export interface TabsRootProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /** The active tab (controlled). Pair with `onValueChange`. */
  value?: string;
  /** The initially active tab when uncontrolled. */
  defaultValue?: string;
  /** Called with the newly activated tab's value. */
  onValueChange?: (value: string) => void;
}

function Root({ value: valueProp, defaultValue, onValueChange, className, children, ...rest }: TabsRootProps) {
  const [value, setValue] = useControllableState<string | undefined>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange as ((next: string | undefined) => void) | undefined,
  });
  const { reduced, canHover } = useMotionPreference();
  const baseId = useId();
  const [hovered, setHovered] = useState<string | null>(null);
  const order = useRef(new Map<string, number>());
  const [direction, setDirection] = useState<1 | -1>(1);

  // Direction of travel is decided where the change starts (click or key).
  const select = (next: string) => {
    const from = value === undefined ? -1 : (order.current.get(value) ?? -1);
    const to = order.current.get(next) ?? -1;
    setDirection(to >= from ? 1 : -1);
    setValue(next);
  };

  return (
    <TabsContext.Provider
      value={{
        value,
        select,
        baseId,
        reduced,
        canHover,
        direction,
        hovered,
        setHovered,
        registerOrder: (v, i) => order.current.set(v, i),
      }}
    >
      <LayoutGroup id={baseId}>
        <div className={cn("flex flex-col gap-6", className)} {...rest}>
          {children}
        </div>
      </LayoutGroup>
    </TabsContext.Provider>
  );
}

export type TabsListProps = Omit<ComponentPropsWithoutRef<"div">, "role">;

function List({ className, children, onKeyDown, onPointerLeave, ...rest }: TabsListProps) {
  const ctx = useTabs("List");
  const ref = useRef<HTMLDivElement>(null);
  const tabs = () =>
    Array.from(ref.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? []);

  // Record each tab's position (for direction) and keep a single Tab stop.
  useLayoutEffect(() => {
    const all = tabs();
    all.forEach((el, i) => {
      if (el.dataset.value !== undefined) ctx.registerOrder(el.dataset.value, i);
    });
    const selected = all.find((el) => el.getAttribute("aria-selected") === "true" && !el.disabled);
    const stop = selected ?? all.find((el) => !el.disabled);
    for (const el of all) el.tabIndex = el === stop ? 0 : -1;
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const enabled = tabs().filter((el) => !el.disabled);
    if (enabled.length === 0) return;
    const index = enabled.indexOf(document.activeElement as HTMLButtonElement);
    const rtl = ref.current ? getComputedStyle(ref.current).direction === "rtl" : false;
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = index + (rtl ? -1 : 1);
        break;
      case "ArrowLeft":
        next = index + (rtl ? 1 : -1);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = enabled.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const target = enabled[(next + enabled.length) % enabled.length];
    if (!target) return;
    target.focus();
    // Automatic activation: panels are cheap to show, so arrows select too.
    if (target.dataset.value !== undefined) ctx.select(target.dataset.value);
  };

  return (
    <div
      ref={ref}
      role="tablist"
      onKeyDown={handleKeyDown}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        ctx.setHovered(null);
      }}
      className={cn(
        "relative flex max-w-full items-stretch gap-1 overflow-x-auto border-b border-su-border [scrollbar-width:none]",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface TabsTriggerProps
  extends Omit<
    ComponentPropsWithoutRef<"button">,
    "value" | "role" | "type" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
  > {
  /** The value of the panel this tab shows. Unique within its root. */
  value: string;
  /** Prevents activating this tab; arrow keys skip it. */
  disabled?: boolean;
}

function Trigger({ value, disabled, className, children, onClick, onPointerEnter, ...rest }: TabsTriggerProps) {
  const ctx = useTabs("Trigger");
  const selected = ctx.value === value;
  const showHover = ctx.canHover && !ctx.reduced && ctx.hovered === value && !disabled;

  return (
    <button
      type="button"
      role="tab"
      id={idFor(ctx.baseId, "tab", value)}
      aria-selected={selected}
      aria-controls={idFor(ctx.baseId, "panel", value)}
      data-value={value}
      data-state={selected ? "active" : "inactive"}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) ctx.select(value);
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType === "mouse") ctx.setHovered(value);
      }}
      className={cn(
        "relative isolate min-h-11 shrink-0 cursor-pointer px-3 pb-1 text-sm font-medium whitespace-nowrap outline-none select-none",
        "transition-colors duration-(--su-dur-fast) ease-su-standard",
        selected ? "text-su-fg" : "text-su-muted pointer-fine:hover:text-su-fg",
        "focus-visible:rounded-su-sm focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-inset",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className,
      )}
      {...rest}
    >
      <AnimatePresence>
        {showHover && (
          <motion.span
            layoutId="su-tabs-hover"
            data-tabs-hover=""
            aria-hidden
            className="absolute inset-x-0 top-1 bottom-2 -z-10 rounded-su-sm bg-su-border"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ ...spring.snappy, opacity: { duration: dur.fast, ease: ease.standard } }}
          />
        )}
      </AnimatePresence>
      {children}
      {selected && (
        <motion.span
          layoutId="su-tabs-indicator"
          data-tabs-indicator=""
          aria-hidden
          className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-su-fg"
          transition={ctx.reduced ? { duration: 0 } : spring.snappy}
        />
      )}
    </button>
  );
}

export interface TabsPanelProps extends Omit<ComponentPropsWithoutRef<"div">, "role"> {
  /** The tab value this panel belongs to. */
  value: string;
}

function Panel({ value, className, children, ...rest }: TabsPanelProps) {
  const ctx = useTabs("Panel");
  const active = ctx.value === value;
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const wasActive = useRef(active);

  // Only the incoming panel animates; the outgoing one is simply hidden so
  // height changes once, at the start, and nothing overlaps.
  useEffect(() => {
    const becameActive = active && !wasActive.current;
    wasActive.current = active;
    if (!becameActive || !scope.current) return;
    const controls = ctx.reduced
      ? animate(scope.current, { opacity: [0, 1] }, { duration: dur.fast, ease: ease.out })
      : animate(
          scope.current,
          { opacity: [0, 1], x: [ctx.direction * distance.tabSlide, 0] },
          { duration: dur.base, ease: ease.out },
        );
    return () => controls.stop();
  }, [active, ctx.direction, ctx.reduced, animate, scope]);

  return (
    <div
      ref={scope}
      role="tabpanel"
      id={idFor(ctx.baseId, "panel", value)}
      aria-labelledby={idFor(ctx.baseId, "tab", value)}
      hidden={!active}
      tabIndex={0}
      data-state={active ? "active" : "inactive"}
      className={cn(
        "rounded-su-sm outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-4 focus-visible:ring-offset-su-bg",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

/**
 * Tabs with an underline that glides to the active tab and a hover surface
 * that follows the pointer between tabs. The incoming panel slides in from
 * the side you moved toward. WAI-ARIA tabs pattern with automatic activation.
 */
export const Tabs = { Root, List, Trigger, Panel };
