"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { activity, distance, dur, ease, exitDur, scale, spring } from "@/lib/motion/tokens";

export interface FeedItem {
  /** Unique, stable id. */
  id: string;
  /** Who did it. */
  actor: string;
  /** What happened, after the actor's name: "merged", "commented on", "deployed". */
  action: string;
  /** What it happened to, shown in full weight: "#482 Faster image uploads". */
  target?: string;
  /** A quote or extra line under the item. */
  detail?: ReactNode;
  /** Relative or absolute time, e.g. "2m ago". */
  time: string;
  /** Day heading this item belongs under, e.g. "Today". Shown when it changes. */
  group?: string;
}

export interface ActivityFeedProps extends Omit<ComponentPropsWithoutRef<"section">, "children" | "title"> {
  /** Newest first. Prepend to add activity. */
  items: readonly FeedItem[];
  /** Heading. Default "Activity". */
  title?: ReactNode;
  /** Accessible name when `title` is not plain text. Default "Activity". */
  label?: string;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

/**
 * A team activity feed. New items slide in at the top and wear a faint
 * accent wash for a moment — but only while you are at the top. If you have
 * scrolled down to read, they wait behind a "2 new updates" pill so nothing
 * moves under your eyes.
 */
export function ActivityFeed({ items, title = "Activity", label = "Activity", className, ...rest }: ActivityFeedProps) {
  const { reduced } = useMotionPreference();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [known, setKnown] = useState<ReadonlySet<string>>(() => new Set(items.map((i) => i.id)));
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
  const [atTop, setAtTop] = useState(true);

  const unseen = items.filter((i) => !known.has(i.id));
  // At the top, new items show at once; further down they are held back behind the pill.
  const visible = atTop ? items : items.filter((i) => known.has(i.id));
  const held = atTop ? 0 : unseen.length;

  // Items seen at the top become known (and wear the wash once); adjusted during render, not in an effect.
  if (atTop && unseen.length > 0) {
    setKnown(new Set(items.map((i) => i.id)));
    setFresh((f) => new Set([...f, ...unseen.map((i) => i.id)]));
  }

  const reveal = () => {
    const el = scrollerRef.current;
    if (el) {
      if (!reduced && typeof el.scrollTo === "function") el.scrollTo({ top: 0, behavior: "smooth" });
      else el.scrollTop = 0;
    }
    setAtTop(true);
  };

  return (
    <section
      aria-label={label}
      className={cn(
        "relative flex w-full flex-col overflow-hidden rounded-su-xl border border-su-border bg-su-surface shadow-su-sm",
        className,
      )}
      {...rest}
    >
      <header className="flex items-center justify-between px-5 pt-4 pb-3">
        <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
      </header>

      <AnimatePresence>
        {held > 0 && (
          <motion.button
            type="button"
            onClick={reveal}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -distance.tooltipOffset * 2, scale: scale.enter }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: dur.base, ease: ease.out } }}
            exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
            whileTap={reduced ? undefined : { scale: scale.press }}
            className="absolute inset-x-0 top-14 z-10 mx-auto flex min-h-11 w-fit cursor-pointer items-center gap-1.5 rounded-full bg-su-fg px-4 text-xs font-medium text-su-bg shadow-su-md outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-surface"
          >
            <svg viewBox="0 0 12 12" fill="none" aria-hidden className="size-3">
              <path d="M6 10V2M2.75 5.25 6 2l3.25 3.25" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {held} new {held === 1 ? "update" : "updates"}
          </motion.button>
        )}
      </AnimatePresence>

      <div
        ref={scrollerRef}
        data-feed-scroller=""
        onScroll={(e) => setAtTop(e.currentTarget.scrollTop < 8)}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2"
      >
        <ul className="flex flex-col">
          <AnimatePresence initial={false}>
            {visible.map((item, i) => {
              const heading = item.group && item.group !== visible[i - 1]?.group ? item.group : undefined;
              return (
                <motion.li
                  key={item.id}
                  layout={reduced ? false : "position"}
                  data-feed-item=""
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: -distance.charRise * 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
                  transition={{ default: { duration: dur.base, ease: ease.out }, layout: spring.layout }}
                >
                  {heading && (
                    <p className="px-3 pt-3 pb-1 text-[11px] font-medium tracking-wide text-su-muted uppercase">{heading}</p>
                  )}
                  <div className="relative flex gap-3 rounded-su-md px-3 py-3">
                    {fresh.has(item.id) && (
                      <motion.span
                        aria-hidden
                        data-feed-fresh=""
                        className="absolute inset-0 rounded-su-md bg-su-accent/10"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 0 }}
                        transition={{ delay: activity.freshHold, duration: dur.slow, ease: ease.standard }}
                      />
                    )}
                    <span
                      aria-hidden
                      className="relative grid size-8 shrink-0 place-items-center rounded-full bg-su-bg text-[11px] font-semibold text-su-muted ring-1 ring-su-border"
                    >
                      {initials(item.actor)}
                    </span>
                    <div className="relative min-w-0 flex-1">
                      <p className="text-sm leading-5 text-pretty">
                        <span className="font-medium">{item.actor}</span>{" "}
                        <span className="text-su-muted">{item.action}</span>
                        {item.target && (
                          <>
                            {" "}
                            <span className="font-medium">{item.target}</span>
                          </>
                        )}
                      </p>
                      {item.detail && (
                        <div className="mt-1.5 border-s-2 border-su-border ps-3 text-sm leading-5 text-su-muted">{item.detail}</div>
                      )}
                    </div>
                    <span className="relative shrink-0 pt-0.5 text-xs tabular-nums text-su-muted">{item.time}</span>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {items.length === 0 && <p className="px-3 py-8 text-center text-sm text-su-muted">Nothing has happened yet.</p>}
      </div>

      <span role="status" className="sr-only">
        {held > 0 ? `${held} new ${held === 1 ? "update" : "updates"}` : ""}
      </span>
    </section>
  );
}
