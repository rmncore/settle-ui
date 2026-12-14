"use client";

import { LayoutGroup, motion } from "motion/react";
import { useId, useState, type ComponentPropsWithoutRef, type MouseEvent } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface PillNavItem {
  /** Unique key, also the value reported on change. */
  value: string;
  label: string;
  href: string;
}

export interface PillNavProps extends Omit<ComponentPropsWithoutRef<"nav">, "children" | "defaultValue" | "onChange"> {
  items: PillNavItem[];
  /** The current page (controlled). */
  value?: string;
  /** Initial current page when uncontrolled. */
  defaultValue?: string;
  /**
   * Called when a link is clicked. Call `event.preventDefault()` there for
   * client-side routing; otherwise the browser follows the link.
   */
  onValueChange?: (value: string, event: MouseEvent<HTMLAnchorElement>) => void;
  /** Landmark name. Default "Main". */
  label?: string;
}

/**
 * A row of links in a pill. The current page sits on a raised surface that
 * glides to the next page as you navigate; a lighter tint follows the pointer.
 */
export function PillNav({ items, value: valueProp, defaultValue, onValueChange, label = "Main", className, ...rest }: PillNavProps) {
  const [value, setValue] = useControllableState<string | undefined>({ value: valueProp, defaultValue, onChange: undefined });
  const { reduced, canHover } = useMotionPreference();
  const [hovered, setHovered] = useState<string | null>(null);
  const group = useId();

  return (
    <nav aria-label={label} className={cn("inline-flex", className)} {...rest}>
      <LayoutGroup id={group}>
        <ul
          className="flex items-center gap-0.5 rounded-full border border-su-border bg-su-surface/70 p-1 shadow-su-sm backdrop-blur-[20px] backdrop-saturate-[1.4]"
          onPointerLeave={() => setHovered(null)}
        >
          {items.map((item) => {
            const current = item.value === value;
            return (
              <li key={item.value}>
                <a
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  onPointerEnter={(e) => canHover && e.pointerType === "mouse" && setHovered(item.value)}
                  onClick={(event) => {
                    onValueChange?.(item.value, event);
                    setValue(item.value);
                  }}
                  className={cn(
                    "relative isolate inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium outline-none",
                    "transition-colors duration-(--su-dur-fast) ease-su-standard",
                    current ? "text-su-fg" : "text-su-muted hover:text-su-fg",
                    "focus-visible:ring-2 focus-visible:ring-su-accent",
                  )}
                >
                  {hovered === item.value && !current && !reduced && (
                    <motion.span
                      layoutId="su-pillnav-hover"
                      aria-hidden
                      className="absolute inset-0 -z-20 rounded-full bg-su-border/60"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ ...spring.snappy, opacity: { duration: dur.fast, ease: ease.standard } }}
                    />
                  )}
                  {current && (
                    <motion.span
                      layoutId="su-pillnav-current"
                      data-pillnav-current=""
                      aria-hidden
                      className="absolute inset-0 -z-10 rounded-full bg-su-surface shadow-su-sm ring-1 ring-su-border"
                      transition={reduced ? { duration: 0 } : spring.snappy}
                    />
                  )}
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </LayoutGroup>
    </nav>
  );
}
