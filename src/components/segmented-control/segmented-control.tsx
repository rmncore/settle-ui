"use client";

import { LayoutGroup, motion } from "motion/react";
import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, scale, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

interface SegmentedControlContextValue {
  value: string | undefined;
  select: (value: string) => void;
  reduced: boolean;
}

const SegmentedControlContext = createContext<SegmentedControlContextValue | null>(null);

function useSegmentedControl() {
  const ctx = useContext(SegmentedControlContext);
  if (!ctx) throw new Error("SegmentedControl.Item must be used inside SegmentedControl.Root");
  return ctx;
}

const ITEM_SELECTOR = '[role="radio"]';

function getItems(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLButtonElement>(ITEM_SELECTOR));
}

export interface SegmentedControlRootProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange" | "role"> {
  /** The selected value (controlled). Pair with `onValueChange`. */
  value?: string;
  /** The initially selected value when uncontrolled. */
  defaultValue?: string;
  /** Called with the new value whenever the user picks an option. */
  onValueChange?: (value: string) => void;
}

function Root({
  value: valueProp,
  defaultValue,
  onValueChange,
  className,
  children,
  onKeyDown,
  ...rest
}: SegmentedControlRootProps) {
  const [value, setValue] = useControllableState<string | undefined>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange as ((next: string | undefined) => void) | undefined,
  });
  const { reduced } = useMotionPreference();
  const groupId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  // Roving tabindex, reconciled from the DOM after every render so it stays
  // correct whatever the children are: the checked radio is the single Tab
  // stop, or the first enabled one when nothing is checked.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const items = getItems(root);
    const checked = items.find((el) => el.getAttribute("aria-checked") === "true" && !el.disabled);
    const stop = checked ?? items.find((el) => !el.disabled);
    for (const el of items) el.tabIndex = el === stop ? 0 : -1;
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const root = rootRef.current;
    if (!root) return;
    const items = getItems(root).filter((el) => !el.disabled);
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const rtl = getComputedStyle(root).direction === "rtl";

    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = index + (rtl ? -1 : 1);
        break;
      case "ArrowLeft":
        next = index + (rtl ? 1 : -1);
        break;
      case "ArrowDown":
        next = index + 1;
        break;
      case "ArrowUp":
        next = index - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = items.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const target = items[(next + items.length) % items.length];
    if (!target) return;
    target.focus();
    const targetValue = target.dataset.value;
    if (targetValue !== undefined) setValue(targetValue);
  };

  return (
    <SegmentedControlContext.Provider value={{ value, select: setValue, reduced }}>
      <LayoutGroup id={groupId}>
        <div
          ref={rootRef}
          role="radiogroup"
          onKeyDown={handleKeyDown}
          className={cn(
            "relative inline-flex max-w-full items-stretch gap-0.5 rounded-full bg-su-border p-1",
            className,
          )}
          {...rest}
        >
          {children}
        </div>
      </LayoutGroup>
    </SegmentedControlContext.Provider>
  );
}

export interface SegmentedControlItemProps
  extends Omit<
    ComponentPropsWithoutRef<"button">,
    | "value"
    | "role"
    | "type"
    | "tabIndex"
    | "onDrag"
    | "onDragStart"
    | "onDragEnd"
    | "onAnimationStart"
  > {
  /** The value this option represents. Must be unique within its root. */
  value: string;
  /** Prevents selecting this option and skips it during arrow-key navigation. */
  disabled?: boolean;
}

function Item({ value, disabled, className, children, onClick, ...rest }: SegmentedControlItemProps) {
  const ctx = useSegmentedControl();
  const selected = ctx.value === value;

  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={selected}
      data-value={value}
      data-state={selected ? "on" : "off"}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) ctx.select(value);
      }}
      whileTap={ctx.reduced || disabled ? undefined : { scale: scale.press }}
      transition={{ duration: dur.instant, ease: ease.out }}
      className={cn(
        "relative isolate min-h-11 min-w-0 flex-auto cursor-pointer rounded-full px-4 text-sm font-medium",
        "select-none whitespace-nowrap outline-none",
        "transition-colors duration-(--su-dur-fast) ease-su-standard",
        selected ? "text-su-fg" : "text-su-muted",
        "pointer-fine:hover:text-su-fg",
        "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className,
      )}
      {...rest}
    >
      {selected && (
        <motion.span
          layoutId="su-segmented-surface"
          data-segmented-surface=""
          aria-hidden
          className="absolute inset-0 -z-10 rounded-full bg-su-surface shadow-su-sm"
          transition={ctx.reduced ? { duration: 0 } : spring.snappy}
        />
      )}
      <span className="block truncate">{children}</span>
    </motion.button>
  );
}

/**
 * A row of mutually exclusive options with one surface that slides to the
 * selected option. Implements the WAI-ARIA radio group pattern.
 */
export const SegmentedControl = { Root, Item };
