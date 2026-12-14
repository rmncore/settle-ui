"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Fragment, useId, useState, type ComponentPropsWithoutRef } from "react";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, spring } from "@/lib/motion/tokens";

export interface Crumb {
  /** Visible text. */
  label: string;
  /** Link target. The last crumb is the current page and isn't a link. */
  href: string;
}

export interface BreadcrumbProps extends Omit<ComponentPropsWithoutRef<"nav">, "children"> {
  /** From the root to the current page. */
  items: Crumb[];
  /** Above this many crumbs the middle ones fold behind "…". Default 4. */
  maxVisible?: number;
  /** Name of the expand button. Default "Show full path". */
  expandLabel?: string;
}

/**
 * A navigation trail. A soft surface glides between crumbs under the pointer;
 * long trails fold their middle behind "…", which opens them in place.
 */
export function Breadcrumb({ items, maxVisible = 4, expandLabel = "Show full path", className, ...rest }: BreadcrumbProps) {
  const { reduced, canHover } = useMotionPreference();
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const group = useId();
  const fold = !expanded && items.length > maxVisible;
  // Keep the first crumb and the last (maxVisible − 2); fold the rest.
  const hidden = fold ? new Set(items.slice(1, items.length - (maxVisible - 2)).map((_, i) => i + 1)) : new Set<number>();

  const separator = (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 shrink-0 text-su-muted/60 rtl:-scale-x-100">
      <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  return (
    <nav aria-label="Breadcrumb" className={className} {...rest}>
      <LayoutGroup id={group}>
        <ol className="flex flex-wrap items-center gap-0.5 text-sm" onPointerLeave={() => setHovered(null)}>
          {items.map((item, i) => {
            if (hidden.has(i)) {
              if (i !== 1) return null;
              return (
                <li key="fold" className="flex items-center gap-0.5">
                  <button
                    type="button"
                    aria-label={expandLabel}
                    onClick={() => setExpanded(true)}
                    className="relative min-h-11 cursor-pointer rounded-su-sm px-2 text-su-muted outline-none hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
                  >
                    …
                  </button>
                  {separator}
                </li>
              );
            }
            const last = i === items.length - 1;
            return (
              <Fragment key={item.href}>
                <motion.li
                  className="flex items-center gap-0.5"
                  initial={expanded && i > 0 && i < items.length - 1 ? (reduced ? { opacity: 0 } : { opacity: 0, x: -4 }) : false}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: dur.base, ease: ease.out }}
                >
                  {last ? (
                    <span aria-current="page" className="px-2 py-1 font-medium text-su-fg">
                      {item.label}
                    </span>
                  ) : (
                    <a
                      href={item.href}
                      onPointerEnter={(e) => canHover && e.pointerType === "mouse" && setHovered(i)}
                      className="relative isolate inline-flex min-h-11 items-center rounded-su-sm px-2 text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
                    >
                      <AnimatePresence>
                        {hovered === i && !reduced && (
                          <motion.span
                            layoutId="su-crumb-hover"
                            aria-hidden
                            className="absolute inset-x-0 inset-y-2 -z-10 rounded-su-sm bg-su-border"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ ...spring.snappy, opacity: { duration: dur.fast } }}
                          />
                        )}
                      </AnimatePresence>
                      {item.label}
                    </a>
                  )}
                  {!last && separator}
                </motion.li>
              </Fragment>
            );
          })}
        </ol>
      </LayoutGroup>
    </nav>
  );
}
