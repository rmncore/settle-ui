"use client";

import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useId, useMemo, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, scale, spring } from "@/lib/motion/tokens";
import { Accordion } from "../accordion";
import { SegmentedControl } from "../segmented-control";

export interface FaqItem {
  id: string;
  question: string;
  /** The answer. Plain text is also searched. */
  answer: ReactNode;
  /** Category, matched against `categories`. */
  category?: string;
  /** Extra words that should find this item, e.g. synonyms. */
  keywords?: readonly string[];
}

export interface FaqProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  /** Heading. */
  title?: ReactNode;
  /** Questions in reading order. */
  items: readonly FaqItem[];
  /** Category filter, in order. "All" is added in front. Omit to hide the filter. */
  categories?: readonly string[];
  /** Show the search field. Default true. */
  searchable?: boolean;
  /** Shown under "No questions match" when a search finds nothing, e.g. a contact link. */
  emptyState?: ReactNode;
  /** Questions open at first. */
  defaultOpen?: string[];
}

const ALL = "__all";

const normalise = (s: string) => s.toLocaleLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

/** Items matching a category and a free-text query (every word must appear somewhere). */
export function filterFaq(items: readonly FaqItem[], category: string | null, query: string) {
  const words = normalise(query).split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    if (category && item.category !== category) return false;
    if (words.length === 0) return true;
    const hay = normalise(
      [item.question, typeof item.answer === "string" ? item.answer : "", ...(item.keywords ?? [])].join(" "),
    );
    return words.every((w) => hay.includes(w));
  });
}

/** Wrap the query's words in <mark>, leaving the rest of the text alone. */
function Highlight({ text, query }: { text: string; query: string }) {
  const words = query.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return <>{text}</>;
  const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-[3px] bg-[color-mix(in_oklch,var(--su-accent)_22%,transparent)] text-inherit">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

const SearchIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
    <circle cx="7" cy="7" r="4.75" stroke="currentColor" strokeWidth="1.5" />
    <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/**
 * Frequently asked questions with a category filter and a search field.
 * Filtering never jumps: questions that stay glide to their new places,
 * questions that leave fade out of the flow at once, and the words you typed
 * are marked in each question.
 */
export function Faq({
  title,
  items,
  categories,
  searchable = true,
  emptyState,
  defaultOpen,
  className,
  ...rest
}: FaqProps) {
  const { reduced } = useMotionPreference();
  const titleId = useId();
  const searchId = useId();
  const [category, setCategory] = useState<string>(ALL);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const visible = useMemo(
    () => filterFaq(items, category === ALL ? null : category, deferredQuery),
    [items, category, deferredQuery],
  );

  const enter = reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter };
  const shown = { opacity: 1, scale: 1, transition: { duration: dur.base, ease: ease.out } };
  const leave = { opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } };
  const count = `${visible.length} ${visible.length === 1 ? "question" : "questions"}`;

  return (
    <section
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : "Frequently asked questions"}
      className={cn("w-full", className)}
      {...rest}
    >
      {title && (
        <h2 id={titleId} className="text-[clamp(1.75rem,4vw,2.5rem)] leading-tight font-semibold tracking-[-0.03em]">
          {title}
        </h2>
      )}

      {(searchable || categories) && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {categories && categories.length > 0 && (
            <SegmentedControl.Root aria-label="Category" value={category} onValueChange={setCategory} className="self-start">
              <SegmentedControl.Item value={ALL} className="px-3 text-xs">
                All
              </SegmentedControl.Item>
              {categories.map((c) => (
                <SegmentedControl.Item key={c} value={c} className="px-3 text-xs">
                  {c}
                </SegmentedControl.Item>
              ))}
            </SegmentedControl.Root>
          )}
          {searchable && (
            <div className="relative sm:w-64">
              <label htmlFor={searchId} className="sr-only">
                Search questions
              </label>
              <span className="pointer-events-none absolute inset-y-0 start-3.5 flex items-center text-su-muted">
                <SearchIcon />
              </span>
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search questions"
                autoComplete="off"
                className={cn(
                  "min-h-11 w-full rounded-full border border-su-border bg-su-surface ps-10 pe-4 text-sm shadow-su-sm outline-none placeholder:text-su-muted",
                  "transition-[border-color,box-shadow] duration-(--su-dur-fast) ease-su-standard",
                  "focus-visible:border-su-accent focus-visible:ring-2 focus-visible:ring-su-accent/30",
                )}
              />
            </div>
          )}
        </div>
      )}

        <Accordion.Root defaultValue={defaultOpen} className="mt-6">
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((item) => (
              <motion.div
                key={item.id}
                data-faq-item={item.id}
                layout={reduced ? false : "position"}
                initial={enter}
                animate={shown}
                exit={leave}
                transition={{ layout: spring.layout }}
              >
                <Accordion.Item value={item.id}>
                  <Accordion.Trigger>
                    <Highlight text={item.question} query={deferredQuery} />
                  </Accordion.Trigger>
                  <Accordion.Content>
                    <div className="max-w-[65ch] text-pretty">{item.answer}</div>
                  </Accordion.Content>
                </Accordion.Item>
              </motion.div>
            ))}
          </AnimatePresence>
        </Accordion.Root>

      <AnimatePresence initial={false}>
        {visible.length === 0 && (
          <motion.div
            key="empty"
            data-faq-empty=""
            className="py-10 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: dur.fast, ease: ease.out } }}
            exit={leave}
          >
            <p className="font-medium">
              {deferredQuery.trim() ? <>No questions match “{deferredQuery.trim()}”</> : "No questions in this category yet"}
            </p>
            {emptyState && <div className="mt-2 text-sm text-su-muted">{emptyState}</div>}
          </motion.div>
        )}
      </AnimatePresence>

      <span role="status" className="sr-only">
        {deferredQuery.trim() || category !== ALL ? count : ""}
      </span>
    </section>
  );
}
