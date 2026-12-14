"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  createContext,
  useContext,
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

interface AccordionContextValue {
  open: string[];
  toggle: (value: string) => void;
  baseId: string;
  reduced: boolean;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);
const ItemContext = createContext<{ value: string; isOpen: boolean; disabled: boolean } | null>(null);

function useAccordion(part: string) {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error(`Accordion.${part} must be used inside Accordion.Root`);
  return ctx;
}
function useItem(part: string) {
  const ctx = useContext(ItemContext);
  if (!ctx) throw new Error(`Accordion.${part} must be used inside Accordion.Item`);
  return ctx;
}

const safe = (value: string) => value.replace(/\s+/g, "-");
const EMPTY: string[] = [];

export interface AccordionRootProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /** Open items (controlled). Always an array, even with `multiple={false}`. */
  value?: string[];
  /** Initially open items when uncontrolled. */
  defaultValue?: string[];
  /** Called with the open items after each toggle. */
  onValueChange?: (value: string[]) => void;
  /** Allow several items open at once. Default `false`: opening one closes the other. */
  multiple?: boolean;
}

function Root({
  value: valueProp,
  defaultValue = EMPTY,
  onValueChange,
  multiple = false,
  className,
  children,
  onKeyDown,
  ...rest
}: AccordionRootProps) {
  const [open, setOpen] = useControllableState<string[]>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const { reduced } = useMotionPreference();
  const baseId = useId();
  const ref = useRef<HTMLDivElement>(null);

  const toggle = (value: string) => {
    if (open.includes(value)) setOpen(open.filter((v) => v !== value));
    else setOpen(multiple ? [...open, value] : [value]);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const triggers = Array.from(
      ref.current?.querySelectorAll<HTMLButtonElement>("[data-accordion-trigger]:not(:disabled)") ?? [],
    );
    const index = triggers.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    let next: number;
    switch (event.key) {
      case "ArrowDown":
        next = (index + 1) % triggers.length;
        break;
      case "ArrowUp":
        next = (index - 1 + triggers.length) % triggers.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = triggers.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    triggers[next]?.focus();
  };

  return (
    <AccordionContext.Provider value={{ open, toggle, baseId, reduced }}>
      <LayoutGroup id={baseId}>
        <div ref={ref} onKeyDown={handleKeyDown} className={cn("flex flex-col", className)} {...rest}>
          {children}
          {/* The closing hairline travels with the items above it instead of jumping. */}
          <motion.div
            aria-hidden
            layout={reduced ? false : "position"}
            transition={spring.layout}
            className="border-t border-su-border"
          />
        </div>
      </LayoutGroup>
    </AccordionContext.Provider>
  );
}

export interface AccordionItemProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Unique within the root. */
  value: string;
  /** Prevents toggling; arrow keys skip it. */
  disabled?: boolean;
}

function Item({ value, disabled = false, className, children, ...rest }: AccordionItemProps) {
  const ctx = useAccordion("Item");
  const isOpen = ctx.open.includes(value);
  return (
    <ItemContext.Provider value={{ value, isOpen, disabled }}>
      <motion.div
        layout={ctx.reduced ? false : "position"}
        transition={spring.layout}
        data-state={isOpen ? "open" : "closed"}
        className={cn("relative border-t border-su-border", className)}
        {...rest}
      >
        {children}
      </motion.div>
    </ItemContext.Provider>
  );
}

export interface AccordionTriggerProps
  extends Omit<
    ComponentPropsWithoutRef<"button">,
    "type" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
  > {
  /** Heading level wrapping the button. Default 3. */
  level?: 2 | 3 | 4 | 5 | 6;
}

function Trigger({ level = 3, className, children, onClick, ...rest }: AccordionTriggerProps) {
  const ctx = useAccordion("Trigger");
  const item = useItem("Trigger");
  const Heading = `h${level}` as const;
  const id = `${ctx.baseId}-trigger-${safe(item.value)}`;
  return (
    <Heading className="flex">
      <button
        type="button"
        id={id}
        data-accordion-trigger=""
        aria-expanded={item.isOpen}
        aria-controls={`${ctx.baseId}-content-${safe(item.value)}`}
        disabled={item.disabled}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) ctx.toggle(item.value);
        }}
        className={cn(
          "group/trigger flex min-h-14 flex-1 cursor-pointer items-center justify-between gap-4 py-4 text-start text-base font-medium outline-none",
          "focus-visible:rounded-su-sm focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
          "disabled:cursor-not-allowed disabled:opacity-40",
          className,
        )}
        {...rest}
      >
        <span className="min-w-0">{children}</span>
        <motion.svg
          aria-hidden
          viewBox="0 0 16 16"
          fill="none"
          className="size-4 shrink-0 text-su-muted transition-colors duration-(--su-dur-fast) ease-su-standard pointer-fine:group-hover/trigger:text-su-fg"
          animate={{ rotate: item.isOpen ? 180 : 0 }}
          transition={ctx.reduced ? { duration: 0 } : spring.layout}
        >
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </button>
    </Heading>
  );
}

export type AccordionContentProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
>;

function Content({ className, children, ...rest }: AccordionContentProps) {
  const ctx = useAccordion("Content");
  const item = useItem("Content");
  const closedClip = "inset(0% 0% 100% 0%)";
  const openClip = "inset(0% 0% 0% 0%)";

  return (
    // popLayout: a closing panel leaves the flow at once, so the items below rise
    // while it clips away, instead of waiting for it to finish.
    <AnimatePresence initial={false} mode="popLayout">
      {item.isOpen && (
        <motion.div
          key="content"
          role="region"
          id={`${ctx.baseId}-content-${safe(item.value)}`}
          aria-labelledby={`${ctx.baseId}-trigger-${safe(item.value)}`}
          data-accordion-content=""
          className={cn("w-full pb-5 text-su-muted", className)}
          initial={ctx.reduced ? { opacity: 0 } : { opacity: 0, clipPath: closedClip }}
          animate={
            ctx.reduced
              ? { opacity: 1, transition: { duration: dur.fast, ease: ease.out } }
              : { opacity: 1, clipPath: openClip, transition: { ...spring.layout, opacity: { duration: dur.base, ease: ease.out } } }
          }
          exit={
            ctx.reduced
              ? { opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }
              : {
                  opacity: 0,
                  clipPath: closedClip,
                  transition: { ...spring.layout, opacity: { duration: exitDur(dur.base), ease: ease.out } },
                }
          }
          {...rest}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Disclosure sections whose content wipes open from the top while the
 * sections below glide down with it (transform-only layout animation, no
 * height animation). One open at a time unless `multiple`.
 */
export const Accordion = { Root, Item, Trigger, Content };
