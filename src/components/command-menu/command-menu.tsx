"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/use-hydrated";
import { useModalLayer } from "@/lib/use-modal-layer";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, scale, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface Command {
  /** Unique id. */
  id: string;
  label: string;
  /** Heading the command is listed under. */
  group?: string;
  /** Extra words that should match (synonyms, old names). */
  keywords?: string[];
  /** Shortcut or hint shown at the end. */
  hint?: string;
  icon?: ReactNode;
  onSelect: () => void;
}

export interface CommandMenuProps {
  commands: Command[];
  /** Open (controlled). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Toggle with ⌘K / Ctrl+K. Default `true`. */
  shortcut?: boolean;
  /** Search field placeholder and name. Default "Search commands". */
  placeholder?: string;
  /** Shown when nothing matches. Default "No results". */
  empty?: ReactNode;
}

/** Case-insensitive match on the label's words or keywords; returns a score (lower is better) or -1. */
export function matchScore(cmd: Pick<Command, "label" | "keywords">, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const label = cmd.label.toLowerCase();
  if (label.startsWith(q)) return 0;
  if (label.split(/\s+/).some((w) => w.startsWith(q))) return 1;
  if (label.includes(q)) return 2;
  if (cmd.keywords?.some((k) => k.toLowerCase().includes(q))) return 3;
  return -1;
}

/**
 * A fast, quiet command palette: ⌘K, type, Enter. It scales up a hair from
 * the centre, the highlight glides between results, and closing returns
 * focus where you were.
 */
export function CommandMenu({
  commands,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  shortcut = true,
  placeholder = "Search commands",
  empty = "No results",
}: CommandMenuProps) {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  const hydrated = useHydrated();
  const { reduced } = useMotionPreference();

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!open);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcut, open, setOpen]);

  if (!hydrated) return null;
  return createPortal(
    <AnimatePresence>
      {open && <Palette key="palette" commands={commands} placeholder={placeholder} empty={empty} reduced={reduced} onClose={() => setOpen(false)} />}
    </AnimatePresence>,
    document.body,
  );
}

function Palette({
  commands,
  placeholder,
  empty,
  reduced,
  onClose,
}: {
  commands: Command[];
  placeholder: string;
  empty: ReactNode;
  reduced: boolean;
  onClose: () => void;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const id = useId();
  useModalLayer(true, layerRef, { onEscape: onClose });

  const results = useMemo(
    () =>
      commands
        .map((c, i) => ({ c, s: matchScore(c, query), i }))
        .filter((r) => r.s >= 0)
        .sort((a, b) => (query ? a.s - b.s : 0) || a.i - b.i)
        .map((r) => r.c),
    [commands, query],
  );
  // Grouped in first-seen order; `flat` is the arrow-key order.
  const groups = useMemo(() => {
    const map = new Map<string, Command[]>();
    for (const c of results) {
      const g = c.group ?? "";
      map.set(g, [...(map.get(g) ?? []), c]);
    }
    return [...map];
  }, [results]);
  const flat = groups.flatMap(([, list]) => list);
  const current = flat[Math.min(active, flat.length - 1)];

  useEffect(() => {
    listRef.current?.querySelector(`[data-command="${current?.id}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [current?.id]);

  const run = (c: Command | undefined) => {
    if (!c) return;
    onClose();
    c.onSelect();
  };
  const from = reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter };

  return (
    <div ref={layerRef} className="fixed inset-0 z-50 grid place-items-start justify-center px-4 pt-[14vh]">
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-su-scrim"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: dur.fast } }}
        exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        className="relative w-full max-w-lg overflow-hidden rounded-su-xl border border-su-border bg-su-surface shadow-su-md"
        initial={from}
        animate={{ opacity: 1, scale: 1, transition: { duration: dur.fast, ease: ease.out } }}
        exit={{ ...from, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
      >
        <div className="flex items-center gap-3 border-b border-su-border px-4">
          <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 shrink-0 text-su-muted">
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.4" />
            <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            data-autofocus
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-activedescendant={current ? `${id}-${current.id}` : undefined}
            aria-autocomplete="list"
            aria-label={placeholder}
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              const n = flat.length;
              if (!n) return;
              if (e.key === "ArrowDown") setActive((a) => (Math.min(a, n - 1) + 1) % n);
              else if (e.key === "ArrowUp") setActive((a) => (Math.min(a, n - 1) - 1 + n) % n);
              else if (e.key === "Enter") run(current);
              else return;
              e.preventDefault();
            }}
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-su-muted"
          />
          <kbd className="rounded-su-sm border border-su-border px-1.5 py-0.5 font-sans text-[11px] text-su-muted">Esc</kbd>
        </div>
        <div ref={listRef} id={`${id}-list`} role="listbox" aria-label="Commands" className="max-h-80 overflow-y-auto p-2">
          {flat.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-su-muted">{empty}</p>
          ) : (
            <LayoutGroup id={id}>
              {groups.map(([group, list]) => (
                <div key={group || "_"} role="group" aria-label={group || undefined}>
                  {group && <div aria-hidden className="px-3 pt-2 pb-1 text-xs font-medium text-su-muted">{group}</div>}
                  {list.map((c) => {
                    const on = c === current;
                    return (
                      <div
                        key={c.id}
                        id={`${id}-${c.id}`}
                        data-command={c.id}
                        role="option"
                        aria-selected={on}
                        onPointerMove={() => !on && setActive(flat.indexOf(c))}
                        onClick={() => run(c)}
                        className={cn("relative isolate flex min-h-11 cursor-pointer items-center gap-3 rounded-su-md px-3 text-sm", on ? "text-su-fg" : "text-su-muted")}
                      >
                        {on && (
                          <motion.div
                            layoutId="su-command-active"
                            aria-hidden
                            className="absolute inset-0 -z-10 rounded-su-md bg-su-border"
                            transition={reduced ? { duration: 0 } : spring.snappy}
                          />
                        )}
                        {c.icon && <span aria-hidden className="grid size-4 place-items-center [&_svg]:size-full">{c.icon}</span>}
                        <span className="flex-1 truncate">{c.label}</span>
                        {c.hint && <span className="text-xs text-su-muted">{c.hint}</span>}
                      </div>
                    );
                  })}
                </div>
              ))}
            </LayoutGroup>
          )}
        </div>
        <div role="status" className="sr-only">
          {query ? `${flat.length} result${flat.length === 1 ? "" : "s"}` : ""}
        </div>
      </motion.div>
    </div>
  );
}
